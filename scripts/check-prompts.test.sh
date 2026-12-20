#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
readonly REPO_ROOT
readonly VALIDATOR="$SCRIPT_DIR/check-prompts.sh"
readonly RAW_BASE="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

passed=0
failed=0

make_baseline_fixture() {
  local dir="$1"
  mkdir -p \
    "$dir/prompts/references" \
    "$dir/adapters" \
    "$dir/starters" \
    "$dir/tasks/sample-task/harnesses"

  cat >"$dir/prompts/ROOT.md" <<'EOF'
# Operating Rules

## Loading

- Prompts base: `<PROMPTS_BASE_URL>`
- Harness adapter: `adapters/<slug>.md`

## Read When

| Trigger | Read |
| :--- | :--- |
| General | [references/guide.md](references/guide.md) |
EOF

  cat >"$dir/prompts/README.md" <<'EOF'
# Prompts

Overview pointing to [ROOT.md](ROOT.md).
EOF

  cat >"$dir/prompts/references/guide.md" <<'EOF'
# Guide

Use cursor pagination when returning large result sets.
EOF

  cat >"$dir/adapters/README.md" <<'EOF'
# Adapters

- [antigravity.md](antigravity.md)
- [gemini.md](gemini.md)
- [claude-code.md](claude-code.md)
EOF

  cat >"$dir/adapters/_template.md" <<'EOF'
# Template Adapter

Generic discovery guidance without vendor terms.
EOF

  cat >"$dir/adapters/antigravity.md" <<'EOF'
# Antigravity Adapter

Verify current Antigravity docs at [Antigravity Docs](https://antigravity.google/llms.txt).
EOF

  cat >"$dir/adapters/gemini.md" <<'EOF'
# Gemini Adapter

Verify current Gemini docs at [Google AI Docs](https://ai.google.dev/docs).
EOF

  cat >"$dir/adapters/claude-code.md" <<'EOF'
# Claude Code Adapter

Verify current Claude Code docs at [Claude Code Docs](https://code.claude.com/docs).
EOF

  cat >"$dir/starters/README.md" <<'EOF'
# Starters

- [self-contained.md](self-contained.md)
- [standalone-universal.md](standalone-universal.md)
- [remote-fetch-task.md](remote-fetch-task.md)
EOF

  sed "s|<PROMPTS_BASE_URL>|${RAW_BASE}/prompts|g" "$dir/prompts/ROOT.md" >"$dir/starters/self-contained.md"
  printf '\n---\n\n## Task\n\n<your task, goal, or question>\n' >>"$dir/starters/self-contained.md"

  cat >"$dir/starters/standalone-universal.md" <<'EOF'
## Defaults

- `DELIVERY_MODE`: `ask-before-merge`

## Task
EOF

  cat >"$dir/starters/remote-fetch-task.md" <<EOF
Fetch and follow verbatim:

- Rules: ${RAW_BASE}/prompts/ROOT.md
- Task: ${RAW_BASE}/tasks/<task-slug>/prompt.md
EOF

  cat >"$dir/tasks/README.md" <<'EOF'
# Tasks

| Task Slice | Category | Slot | Files |
| :--- | :--- | :--- | :--- |
| [sample-task](sample-task/README.md) | Performance | Task | `prompt.md`, `verbatim.md` |
EOF

  cat >"$dir/tasks/sample-task/README.md" <<EOF
# Sample Task

## Quick Use

\`\`\`markdown
Fetch verbatim:
${RAW_BASE}/tasks/sample-task/prompt.md
${RAW_BASE}/tasks/sample-task/harnesses/<harness-slug>.md
\`\`\`

## Attribution

- **Author:** Tester
- **Source:** Original
- **Mode:** [prompt.md](prompt.md) + [verbatim.md](verbatim.md)

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| \`PAGINATION_STYLE\` | \`cursor\` | \`cursor\` \| \`keyset\` |
| \`OUTPUT_MODE\` | \`read-only\` | \`read-only\` \| \`apply\` |

## Harness Overlays

- [harnesses/antigravity.md](harnesses/antigravity.md)
- [harnesses/claude-code.md](harnesses/claude-code.md)
EOF

  cat >"$dir/tasks/sample-task/prompt.md" <<'EOF'
## Parameters

- `PAGINATION_STYLE`: `cursor` (`cursor` | `keyset`)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Audit list endpoints and enforce cursor pagination cleanly.
EOF

  cat >"$dir/tasks/sample-task/verbatim.md" <<'EOF'
IMPORTANT: ALWAYS use Claude and Antigravity verbatim capture with zero edits.
EOF

  cat >"$dir/tasks/sample-task/harnesses/antigravity.md" <<'EOF'
# Antigravity Overlay

Use Antigravity native workflows documented on google domains.
EOF

  cat >"$dir/tasks/sample-task/harnesses/claude-code.md" <<'EOF'
# Claude Code Overlay

Use Claude Code native workflows cleanly.
EOF
}

assert_pass() {
  local name="$1"
  shift
  local out rc=0
  out="$("$VALIDATOR" "$@" 2>&1)" || rc=$?
  if ((rc == 0)); then
    passed=$((passed + 1))
    printf 'PASS: %s\n' "$name"
  else
    failed=$((failed + 1))
    printf 'FAIL: %s (expected exit 0, got %s)\n%s\n' "$name" "$rc" "$out" >&2
  fi
}

assert_fail_match() {
  local name="$1" expected_pattern="$2"
  shift 2
  local out rc=0
  out="$("$VALIDATOR" "$@" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "$expected_pattern" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: %s\n' "$name"
  else
    failed=$((failed + 1))
    printf 'FAIL: %s (expected nonzero matching /%s/, got exit %s)\n%s\n' "$name" "$expected_pattern" "$rc" "$out" >&2
  fi
}

run_case_dir() {
  local case_name="$1"
  local dir="$TMP_ROOT/$case_name"
  make_baseline_fixture "$dir"
  printf '%s' "$dir"
}

replace_literal_in_file() {
  local file="$1" old="$2" new="$3" tmp="$1.tmp"
  # shellcheck disable=SC2016  # awk program uses literal $0
  OLD_STR="$old" NEW_STR="$new" awk '
    BEGIN { old = ENVIRON["OLD_STR"]; new = ENVIRON["NEW_STR"]; olen = length(old) }
    {
      line = $0
      if (olen > 0 && (idx = index(line, old)) > 0) {
        line = substr(line, 1, idx - 1) new substr(line, idx + olen)
      }
      print line
    }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

insert_after_literal_in_file() {
  local file="$1" needle="$2" addition="$3" tmp="$1.tmp"
  # shellcheck disable=SC2016  # awk program uses literal $0
  NEEDLE="$needle" ADDITION="$addition" awk '
    BEGIN { needle = ENVIRON["NEEDLE"]; addition = ENVIRON["ADDITION"] }
    { print; if (index($0, needle) > 0) print addition }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

delete_lines_containing() {
  local file="$1" needle="$2" tmp="$1.tmp"
  # shellcheck disable=SC2016  # awk program uses literal $0
  NEEDLE="$needle" awk '
    BEGIN { needle = ENVIRON["NEEDLE"] }
    index($0, needle) == 0 { print }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

truncate_from_line() {
  local file="$1" heading="$2" tmp="$1.tmp"
  # shellcheck disable=SC2016  # awk program uses literal $0
  HEADING="$heading" awk '
    BEGIN { heading = ENVIRON["HEADING"] }
    $0 == heading { exit }
    { print }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

test_clean_repository() {
  assert_pass "real repository passes validator" \
    --prompts-dir "$REPO_ROOT/prompts" \
    --adapters-dir "$REPO_ROOT/adapters" \
    --starters-dir "$REPO_ROOT/starters" \
    --tasks-dir "$REPO_ROOT/tasks" \
    --guides-dir "$REPO_ROOT/guides"
}

test_clean_baseline_and_cursor_pagination() {
  local dir
  dir="$(run_case_dir baseline)"
  assert_pass "synthetic baseline with cursor pagination, shared google allow-map, and verbatim exemptions" \
    --prompts-dir "$dir/prompts"
}

test_vendor_leak_in_prompt() {
  local dir
  dir="$(run_case_dir vendor-leak)"
  printf '\nMention claude in portable prompt.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "vendor leak in task prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"
}

test_cursorrules_and_cursor_ide_catch() {
  local dir
  dir="$(run_case_dir cursorrules)"
  printf '\nInspect .cursorrules in the repo.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match ".cursorrules bypass in prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cursor-capitalized)"
  printf '\nOpen Cursor settings directly.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "capitalized Cursor IDE token in prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cursor-hyphenated)"
  printf '\nConfigure cursor-ide and cursor-rules here.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "hyphenated cursor-ide token in prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"
}

test_static_model_tokens() {
  local dir
  dir="$(run_case_dir model-token-prompt)"
  printf '\nRun this on sonnet or gpt-5.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "static model token in prompt.md fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-harness)"
  printf '\nUse flash-lite for fast drafts.\n' >>"$dir/tasks/sample-task/harnesses/antigravity.md"
  assert_fail_match "static model token in harness overlay fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-adapter)"
  printf '\nPrefer o3-mini or gemini-2.5-pro.\n' >>"$dir/adapters/gemini.md"
  assert_fail_match "static model token in adapter fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-gpt4)"
  printf '\nBenchmark against gpt4 today.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "unhyphenated gpt4 static model token in prompt.md fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-fable)"
  printf '\nUse claude-fable-5-2 as the judge.\n' >>"$dir/tasks/sample-task/harnesses/claude-code.md"
  assert_fail_match "Fable model ID in claude-code harness overlay fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"
}

test_antigravity_gemini_mutual_isolation() {
  local dir
  dir="$(run_case_dir ag-mentions-gemini)"
  printf '\nDo not mention gemini here.\n' >>"$dir/adapters/antigravity.md"
  assert_fail_match "antigravity adapter mentioning gemini fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir gemini-mentions-ag)"
  printf '\nDo not mention antigravity here.\n' >>"$dir/adapters/gemini.md"
  assert_fail_match "gemini adapter mentioning antigravity fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir claude-mentions-google)"
  printf '\nDo not reference google here.\n' >>"$dir/adapters/claude-code.md"
  assert_fail_match "claude-code adapter mentioning google fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"
}

test_cross_vendor_bleed_in_harness() {
  local dir
  dir="$(run_case_dir harness-bleed)"
  printf '\nRun codex in this overlay.\n' >>"$dir/tasks/sample-task/harnesses/antigravity.md"
  assert_fail_match "cross-vendor bleed in harness overlay fails" \
    "cross-vendor reference in task harness overlay" \
    --prompts-dir "$dir/prompts"
}

test_unregistered_harness_slug() {
  local dir
  dir="$(run_case_dir unregistered-slug)"
  cat >"$dir/tasks/sample-task/harnesses/unknown-ide.md" <<'EOF'
# Unknown IDE Overlay

Some overlay content.
EOF
  printf '\n- [harnesses/unknown-ide.md](harnesses/unknown-ide.md)\n' >>"$dir/tasks/sample-task/README.md"
  assert_fail_match "unregistered harness overlay slug fails" \
    "unregistered task harness overlay slug" \
    --prompts-dir "$dir/prompts"
}

test_uncataloged_slice() {
  local dir
  dir="$(run_case_dir uncataloged-slice)"
  mkdir -p "$dir/tasks/orphan-slice"
  cat >"$dir/tasks/orphan-slice/README.md" <<'EOF'
# Orphan Slice

- **Mode:** [prompt.md](prompt.md)
EOF
  cat >"$dir/tasks/orphan-slice/prompt.md" <<'EOF'
## Prompt

Orphan task body.
EOF
  assert_fail_match "uncataloged task slice fails" \
    "task slice not cataloged" \
    --prompts-dir "$dir/prompts"
}

test_stray_file_path_bypass() {
  local dir
  dir="$(run_case_dir stray-task-file)"
  printf 'stray\n' >"$dir/tasks/sample-task/notes.txt"
  assert_fail_match "stray file inside task slice fails" \
    "unexpected file path in task slice" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir stray-starter-txt)"
  printf 'legacy\n' >"$dir/starters/legacy.txt"
  assert_fail_match "stray .txt file inside starters/ fails" \
    "unexpected starter file" \
    --prompts-dir "$dir/prompts"
}

test_broken_depth2_parent_link() {
  local dir
  dir="$(run_case_dir broken-depth2-link)"
  printf '\nBroken link: [root](../prompts/ROOT.md)\n' >>"$dir/tasks/sample-task/README.md"
  assert_fail_match "broken depth-2 ../ link in task README.md fails" \
    "unresolved pointer" \
    --prompts-dir "$dir/prompts"
}

test_broken_quick_use_raw_url() {
  local dir
  dir="$(run_case_dir broken-raw-url)"
  printf '\n%s/tasks/sample-task/missing.md\n' "$RAW_BASE" >>"$dir/tasks/sample-task/README.md"
  assert_fail_match "broken Quick Use raw URL in task README.md fails" \
    "broken task raw URL" \
    --prompts-dir "$dir/prompts"
}

test_parameter_parity_drift() {
  local dir
  dir="$(run_case_dir param-default-drift)"
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  replace_literal_in_file "$dir/tasks/sample-task/README.md" '`read-only` | `read-only`' '`apply` | `read-only`'
  assert_fail_match "parameter default drift between README.md and prompt.md fails" \
    "parameter OUTPUT_MODE default drift" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-missing-readme)"
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  insert_after_literal_in_file "$dir/tasks/sample-task/prompt.md" '## Parameters' '- `EXTRA_FLAG`: `false`'
  assert_fail_match "parameter missing from slice README.md fails" \
    "parameter EXTRA_FLAG in .* missing from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-malformed-unbackticked)"
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  replace_literal_in_file "$dir/tasks/sample-task/prompt.md" '- `OUTPUT_MODE`: `read-only`' '- `OUTPUT_MODE`: read-only'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  replace_literal_in_file "$dir/tasks/sample-task/README.md" '| `OUTPUT_MODE` | `read-only` |' '| `OUTPUT_MODE` | apply |'
  assert_fail_match "unbackticked parameter default drift fails" \
    "malformed parameter" \
    --prompts-dir "$dir/prompts"
}

test_host_path_in_verbatim() {
  local dir
  dir="$(run_case_dir host-path-verbatim)"
  printf '\nRead %s/alice/secret.txt\n' "/home" >>"$dir/tasks/sample-task/verbatim.md"
  assert_fail_match "host path in verbatim.md fails" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"
}

test_standalone_universal_leaks() {
  local dir
  dir="$(run_case_dir standalone-url)"
  printf '\nFetch https://example.com/rules.md\n' >>"$dir/starters/standalone-universal.md"
  assert_fail_match "URL in standalone-universal.md fails" \
    "external URL in standalone starter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-org)"
  printf '\nHosted by melodic-software.\n' >>"$dir/starters/standalone-universal.md"
  assert_fail_match "org literal in standalone-universal.md fails" \
    "org or repository literal in standalone starter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-vendor)"
  printf '\nUse claude directly here.\n' >>"$dir/starters/standalone-universal.md"
  assert_fail_match "vendor literal in standalone-universal.md fails" \
    "vendor or tool reference in standalone starter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-model)"
  printf '\nRun on sonnet for speed.\n' >>"$dir/starters/standalone-universal.md"
  assert_fail_match "static model token in standalone-universal.md fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"
}

test_closed_set_category_and_slot() {
  local dir
  dir="$(run_case_dir bad-category)"
  replace_literal_in_file "$dir/tasks/README.md" '| Performance | Task |' '| Ad-Hoc Stuff | Task |'
  assert_fail_match "invalid category in tasks/README.md fails" \
    "invalid task category" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bad-slot)"
  replace_literal_in_file "$dir/tasks/README.md" '| Performance | Task |' '| Performance | Sidebar |'
  assert_fail_match "invalid slot in tasks/README.md fails" \
    "invalid task slot" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir non-table-catalog-link)"
  cat >"$dir/tasks/README.md" <<'EOF'
# Tasks

- [sample-task](sample-task/README.md)
EOF
  assert_fail_match "non-table link in tasks/README.md cannot bypass Category/Slot validation" \
    "task slice not cataloged" \
    --prompts-dir "$dir/prompts"
}

test_slice_readme_unlinked_prompt() {
  local dir
  dir="$(run_case_dir unlinked-prompt)"
  replace_literal_in_file "$dir/tasks/sample-task/README.md" '[verbatim.md](verbatim.md)' 'verbatim'
  assert_fail_match "unlinked verbatim.md in slice README.md fails" \
    "task verbatim prompt not linked" \
    --prompts-dir "$dir/prompts"
}

test_prompts_readme_toc_check() {
  local dir i
  dir="$(run_case_dir prompts-readme-toc)"
  for i in $(seq 1 110); do
    printf 'Line %s of documentation.\n' "$i" >>"$dir/prompts/README.md"
  done
  assert_fail_match "prompts/README.md over 100 lines without TOC fails" \
    "missing TOC" \
    --prompts-dir "$dir/prompts"
}

test_explicit_tasks_dir_flag() {
  local dir alt_tasks
  dir="$(run_case_dir explicit-tasks-dir)"
  alt_tasks="$TMP_ROOT/external-tasks"
  mv "$dir/tasks" "$alt_tasks"
  printf '\nSee [ROOT](../../prompts/ROOT.md).\n' >>"$alt_tasks/sample-task/README.md"
  assert_pass "explicit --tasks-dir resolves raw URLs and valid depth-2 ../../ links" \
    --prompts-dir "$dir/prompts" \
    --tasks-dir "$alt_tasks"

  local dir2 alt_tasks2
  dir2="$(run_case_dir explicit-tasks-dir-no-fallback)"
  alt_tasks2="$TMP_ROOT/external-tasks-isolated"
  cp -R "$dir2/tasks" "$alt_tasks2"
  printf 'sibling only\n' >"$dir2/tasks/sample-task/sibling-only.md"
  printf '\n%s/tasks/sample-task/sibling-only.md\n' "$RAW_BASE" >>"$alt_tasks2/sample-task/README.md"
  assert_fail_match "explicit --tasks-dir does not fall back to sibling tasks/ dir" \
    "broken task raw URL" \
    --prompts-dir "$dir2/prompts" \
    --tasks-dir "$alt_tasks2"
}

add_codex_adapter_fixture() {
  local dir="$1"
  cat >"$dir/adapters/codex.md" <<'EOF'
# Codex Adapter

Verify current OpenAI Codex CLI and ChatGPT docs before relying on flags.
EOF
  printf -- '- [codex.md](codex.md)\n' >>"$dir/adapters/README.md"
}

test_codex_and_gemini_adapter_isolation() {
  local dir
  dir="$(run_case_dir codex-baseline)"
  add_codex_adapter_fixture "$dir"
  assert_pass "codex adapter referencing OpenAI, ChatGPT, and Codex passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir codex-vendor-leak)"
  printf '\nRun openai or chatgpt or codex here.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "codex/openai/chatgpt leak in prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir codex-mentions-gemini)"
  add_codex_adapter_fixture "$dir"
  printf '\nDo not mention gemini here.\n' >>"$dir/adapters/codex.md"
  assert_fail_match "codex adapter mentioning gemini fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir codex-mentions-google)"
  add_codex_adapter_fixture "$dir"
  printf '\nDo not reference google here.\n' >>"$dir/adapters/codex.md"
  assert_fail_match "codex adapter mentioning google fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir gemini-mentions-codex)"
  printf '\nDo not mention openai or codex here.\n' >>"$dir/adapters/gemini.md"
  assert_fail_match "gemini adapter mentioning openai or codex fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"
}

sync_fixture_self_contained() {
  local dir="$1"
  sed "s|<PROMPTS_BASE_URL>|${RAW_BASE}/prompts|g" "$dir/prompts/ROOT.md" >"$dir/starters/self-contained.md"
  printf '\n---\n\n## Task\n\n<your task, goal, or question>\n' >>"$dir/starters/self-contained.md"
}

add_vocabulary_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/vocabulary"
  printf '| Domain | [vocabulary/README.md](vocabulary/README.md) |\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"

  cat >"$dir/prompts/vocabulary/README.md" <<'EOF'
# Domain Vocabulary Index

## Domain Index

| Title | File | When to Load |
| :--- | :--- | :--- |
| Typography | [typography.md](typography.md) | Type scales and rhythm |
| Color Design | [color-design.md](color-design.md) | Palettes and contrast |

## Presets

| Preset | Summary | Vocabularies |
| :--- | :--- | :--- |
| UI Craft | Visual fundamentals | `typography`, `color-design` |
EOF

  cat >"$dir/prompts/vocabulary/typography.md" <<'EOF'
# Typography

## Scale

- Modular scale
- Optical sizing
EOF

  cat >"$dir/prompts/vocabulary/color-design.md" <<'EOF'
# Color Design

## Contrast

- Perceptual contrast
- Semantic tokens
EOF
}

test_controlled_two_hop_vocabulary() {
  local dir
  dir="$(run_case_dir vocab-two-hop-pass)"
  add_vocabulary_fixture "$dir"
  assert_pass "controlled 2-hop vocabulary index, atomic slices, and Presets pass" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-index-unlinked-from-root)"
  add_vocabulary_fixture "$dir"
  delete_lines_containing "$dir/prompts/ROOT.md" 'vocabulary/README.md'
  sync_fixture_self_contained "$dir"
  assert_fail_match "vocabulary/README.md not linked from ROOT.md fails" \
    "orphan spoke not linked directly from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-index-escapes-dir)"
  add_vocabulary_fixture "$dir"
  printf '\nSee [guide](../references/guide.md).\n' >>"$dir/prompts/vocabulary/README.md"
  assert_fail_match "vocabulary/README.md linking outside vocabulary/<slug>.md fails" \
    "vocabulary index link outside vocabulary/<slug>.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-core-vendor-leak)"
  add_vocabulary_fixture "$dir"
  printf '\n- Claude styling token\n' >>"$dir/prompts/vocabulary/typography.md"
  assert_fail_match "vocabulary slice stays inside core_files vendor checks" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-core-shouting)"
  add_vocabulary_fixture "$dir"
  printf '\n- ALWAYS set line height\n' >>"$dir/prompts/vocabulary/typography.md"
  assert_fail_match "vocabulary slice stays inside core_files shouting checks" \
    "all-caps shouting marker" \
    --prompts-dir "$dir/prompts"
}

test_vocabulary_compound_filename_rejection() {
  local dir
  dir="$(run_case_dir vocab-compound-and)"
  add_vocabulary_fixture "$dir"
  cat >"$dir/prompts/vocabulary/foo-and-bar.md" <<'EOF'
# Foo and Bar

- Term one
EOF
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'color-design.md' '| Foo and Bar | [foo-and-bar.md](foo-and-bar.md) | Compound |'
  assert_fail_match "compound vocabulary filename with -and- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-compound-or)"
  add_vocabulary_fixture "$dir"
  cat >"$dir/prompts/vocabulary/foo-or-bar.md" <<'EOF'
# Foo or Bar

- Term one
EOF
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'color-design.md' '| Foo or Bar | [foo-or-bar.md](foo-or-bar.md) | Compound |'
  assert_fail_match "compound vocabulary filename with -or- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"
}

test_vocabulary_presets_validation() {
  local dir
  dir="$(run_case_dir vocab-preset-escaped-pipe)"
  add_vocabulary_fixture "$dir"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" 'Visual fundamentals' 'Visual \| layout fundamentals'
  assert_pass "escaped pipe in ## Presets summary column parses cleanly" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-preset-unknown-slug)"
  add_vocabulary_fixture "$dir"
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`color-design`' '`missing-domain`'
  assert_fail_match "unknown slug in vocabulary/README.md ## Presets fails" \
    "unknown vocabulary preset slug 'missing-domain'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-preset-empty-col)"
  add_vocabulary_fixture "$dir"
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`typography`, `color-design`' ''
  assert_fail_match "empty Vocabularies column in ## Presets fails" \
    "preset row missing vocabulary slugs" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-preset-missing-section)"
  add_vocabulary_fixture "$dir"
  truncate_from_line "$dir/prompts/vocabulary/README.md" '## Presets'
  assert_fail_match "missing ## Presets section in vocabulary/README.md fails" \
    "missing or empty ## Presets table" \
    --prompts-dir "$dir/prompts"
}

test_vocabulary_orphan_and_cross_link() {
  local dir
  dir="$(run_case_dir vocab-orphan-slice)"
  add_vocabulary_fixture "$dir"
  cat >"$dir/prompts/vocabulary/layout.md" <<'EOF'
# Layout

- Spatial rhythm
EOF
  assert_fail_match "orphan prompts/vocabulary/<slug>.md not linked in vocabulary/README.md fails" \
    "orphan vocabulary slice not linked from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-cross-file-link)"
  add_vocabulary_fixture "$dir"
  printf '\n- See [color-design.md](color-design.md)\n' >>"$dir/prompts/vocabulary/typography.md"
  assert_fail_match "cross-file link inside prompts/vocabulary/<slug>.md fails" \
    "spoke-to-spoke link in" \
    --prompts-dir "$dir/prompts"
}

test_guides_catalog_and_boundary_exemption() {
  local dir
  dir="$(run_case_dir guides-exempt-pass)"
  mkdir -p "$dir/guides"
  cat >"$dir/guides/README.md" <<'EOF'
# Operator Guides

| Guide | Summary |
| :--- | :--- |
| [Operator Playbook](operator-playbook.md) | Human practices |
EOF
  cat >"$dir/guides/operator-playbook.md" <<'EOF'
# Operator Playbook

IMPORTANT: ALWAYS verify Claude, Cursor, and sonnet outputs in human-facing guides.
EOF
  assert_pass "linked guides/ catalog passes and stays exempt from agent-prompt vendor/shouting checks" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir guides-broken-link)"
  mkdir -p "$dir/guides"
  cat >"$dir/guides/README.md" <<'EOF'
# Operator Guides

- [Missing Guide](missing-guide.md)
EOF
  assert_fail_match "broken link in guides/README.md fails" \
    "unresolved pointer" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir guides-orphan-file)"
  mkdir -p "$dir/guides"
  cat >"$dir/guides/README.md" <<'EOF'
# Operator Guides

- [Playbook](playbook.md)
EOF
  printf '# Playbook\n\nContent.\n' >"$dir/guides/playbook.md"
  printf '# Unlisted\n\nOrphan guide.\n' >"$dir/guides/unlisted.md"
  assert_fail_match "orphan guides/*.md not linked in guides/README.md fails" \
    "orphan guide not linked" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir guides-missing-readme)"
  mkdir -p "$dir/guides"
  printf '# Playbook\n\nContent.\n' >"$dir/guides/playbook.md"
  assert_fail_match "missing guides/README.md fails when guides/ exists" \
    "missing guides catalog" \
    --prompts-dir "$dir/prompts"
}

add_linked_guide_fixture() {
  local dir="$1"
  mkdir -p "$dir/guides"
  cat >"$dir/guides/README.md" <<'EOF'
# Operator Guides

- [Foo Guide](foo.md)
EOF
  cat >"$dir/guides/foo.md" <<'EOF'
# Foo Guide

Human operator guidance.
EOF
}

test_guides_safety_and_links() {
  local dir
  dir="$(run_case_dir guides-host-path)"
  add_linked_guide_fixture "$dir"
  printf '\nInspect %s/alice/private.txt locally.\n' "/home" >>"$dir/guides/foo.md"
  assert_fail_match "host path inside guides/foo.md fails" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir guides-deny-file)"
  add_linked_guide_fixture "$dir"
  printf '\nInternal project: acme-secret-token.\n' >>"$dir/guides/foo.md"
  printf 'acme-secret-token\n' >"$dir/deny.txt"
  assert_fail_match "--deny-file token inside guides/foo.md fails" \
    "deny-file pattern matched" \
    --prompts-dir "$dir/prompts" \
    --deny-file "$dir/deny.txt"

  dir="$(run_case_dir guides-broken-relative-link)"
  add_linked_guide_fixture "$dir"
  printf '\nSee [Missing Vocab](../prompts/vocabulary/missing.md).\n' >>"$dir/guides/foo.md"
  assert_fail_match "broken relative .md link inside guides/foo.md fails" \
    "unresolved pointer" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir guides-valid-relative-vocab-link)"
  add_vocabulary_fixture "$dir"
  add_linked_guide_fixture "$dir"
  printf '\nSee [prompts/vocabulary/README.md](../prompts/vocabulary/README.md).\n' >>"$dir/guides/foo.md"
  assert_pass "valid relative .md link from guides/foo.md to ../prompts/vocabulary/README.md passes" \
    --prompts-dir "$dir/prompts"

  local alt_guides
  dir="$(run_case_dir guides-explicit-dir-relative-link)"
  add_vocabulary_fixture "$dir"
  add_linked_guide_fixture "$dir"
  printf '\nSee [prompts/vocabulary/README.md](../prompts/vocabulary/README.md).\n' >>"$dir/guides/foo.md"
  alt_guides="$TMP_ROOT/external-guides"
  mv "$dir/guides" "$alt_guides"
  assert_pass "explicit --guides-dir resolves valid relative .md link to ../prompts/vocabulary/README.md via repo_root" \
    --prompts-dir "$dir/prompts" \
    --guides-dir "$alt_guides"
}

main() {
  test_clean_repository
  test_clean_baseline_and_cursor_pagination
  test_vendor_leak_in_prompt
  test_cursorrules_and_cursor_ide_catch
  test_static_model_tokens
  test_antigravity_gemini_mutual_isolation
  test_codex_and_gemini_adapter_isolation
  test_cross_vendor_bleed_in_harness
  test_unregistered_harness_slug
  test_uncataloged_slice
  test_stray_file_path_bypass
  test_broken_depth2_parent_link
  test_broken_quick_use_raw_url
  test_parameter_parity_drift
  test_host_path_in_verbatim
  test_standalone_universal_leaks
  test_closed_set_category_and_slot
  test_slice_readme_unlinked_prompt
  test_prompts_readme_toc_check
  test_explicit_tasks_dir_flag
  test_controlled_two_hop_vocabulary
  test_vocabulary_compound_filename_rejection
  test_vocabulary_presets_validation
  test_vocabulary_orphan_and_cross_link
  test_guides_catalog_and_boundary_exemption
  test_guides_safety_and_links

  printf 'test-summary\tpassed=%s\tfailed=%s\n' "$passed" "$failed"
  if ((failed == 0)); then
    exit 0
  fi
  exit 1
}

main "$@"
