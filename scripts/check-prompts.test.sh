#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
readonly REPO_ROOT
readonly VALIDATOR="$SCRIPT_DIR/check-prompts.sh"
readonly RAW_BASE="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"
readonly FIXTURE_TASK_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'
unset CHECK_PROMPTS_RAW_BASE_URL GITHUB_REPOSITORY

# shellcheck source=check-test-lib.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/check-test-lib.sh"
# shellcheck source=lib/check-isolation-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-isolation-tests.sh"
# shellcheck source=lib/check-starters-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-starters-tests.sh"
# shellcheck source=lib/check-kernel-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-kernel-tests.sh"
# shellcheck source=lib/check-preloader-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-preloader-tests.sh"
# shellcheck source=lib/check-cards-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-cards-tests.sh"
# shellcheck source=lib/check-symlink-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-symlink-tests.sh"
# shellcheck source=lib/check-pre-pr-tests.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-pre-pr-tests.sh"

sync_fixture_self_contained() {
  local dir="$1"
  sed "s|<PROMPTS_BASE_URL>|${RAW_BASE}/prompts|g" "$dir/prompts/ROOT.md" >"$dir/starters/self-contained.md"
  printf '%s' "$FIXTURE_TASK_FOOTER" >>"$dir/starters/self-contained.md"
}

add_adapter_fixture() {
  local dir="$1" slug="$2" title="$3" docs="$4"
  printf -- '- [%s.md](%s.md) [Docs](%s)\n' "$slug" "$slug" "$docs" >>"$dir/adapters/README.md"
  printf '# %s Adapter\n\nVerify current [%s docs](%s).\n' "$title" "$title" "$docs" >"$dir/adapters/$slug.md"
}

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

## Core Invariants

- **Epistemics:** Verify live state verbatim.

## Boundaries

### Ask First

- Destructive actions outside task scope.
- External posts or installing host tools.

### Never

- Fabricate output.

## Symptom Triage

- Report missing items verbatim.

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

  printf '# Adapters\n\n' >"$dir/adapters/README.md"
  add_adapter_fixture "$dir" antigravity 'Antigravity' https://antigravity.google/llms.txt
  add_adapter_fixture "$dir" gemini 'Gemini Google AI' https://ai.google.dev/docs
  add_adapter_fixture "$dir" claude-code 'Claude Code' https://code.claude.com/docs

  cat >"$dir/adapters/_template.md" <<'EOF'
# Template Adapter

Generic discovery guidance without vendor terms.
EOF

  cat >"$dir/starters/README.md" <<'EOF'
# Starters

- [self-contained.md](self-contained.md)
- [standalone-universal.md](standalone-universal.md)
- [remote-fetch-task.md](remote-fetch-task.md)
EOF

  sync_fixture_self_contained "$dir"

  cat >"$dir/starters/standalone-universal.md" <<'EOF'
## Defaults

- `DELIVERY_MODE`: `ask-before-merge`

## Core Invariants

- **Epistemics:** Verify live state verbatim.

## Boundaries

### Ask First

- Destructive actions outside task scope.
- External posts or installing host tools.

### Never

- Fabricate output.

---

## Overrides

## Task
EOF

  cat >"$dir/starters/remote-fetch-task.md" <<EOF
Fetch and follow verbatim:

- Rules: ${RAW_BASE}/prompts/ROOT.md
- Prompts base: \`${RAW_BASE}/prompts\`
- Task: \`${RAW_BASE}/tasks/<task-slug>/prompt.md\`
EOF

  cat >"$dir/tasks/README.md" <<'EOF'
# Tasks

| Task Slice | Category | Slot | Files | Key Parameters |
| :--- | :--- | :--- | :--- | :--- |
| [sample-task](sample-task/README.md) | Performance | Task | `prompt.md`, `verbatim.md` | `PAGINATION_STYLE`, `OUTPUT_MODE` |
EOF

  cat >"$dir/tasks/sample-task/README.md" <<EOF
# Sample Task

## Quick Use

\`\`\`markdown
Fetch verbatim:
${RAW_BASE}/tasks/sample-task/prompt.md
\`${RAW_BASE}/tasks/sample-task/harnesses/<harness-slug>.md\`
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

delete_lines_containing() {
  local file="$1" needle="$2" tmp="$1.tmp"
  NEEDLE="$needle" awk '
    BEGIN { needle = ENVIRON["NEEDLE"] }
    index($0, needle) == 0 { print }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

test_prompt_guards() {
  local dir phrase help_text id
  help_text="$("$VALIDATOR" --help)"
  for id in CHK-01 CHK-06 CHK-08 CHK-11; do
    [[ "$help_text" == *"$id"* ]] || {
      printf 'FAIL: missing %s in validator help\n' "$id" >&2
      return 1
    }
  done
  dir="$(run_case_dir task-capture)"
  printf '\nLoad tasks/sample-task/verbatim.md before answering.\n' >>"$dir/prompts/references/guide.md"
  assert_fail_match "verbatim capture in reusable prose" "CHK-06.*guide.md.*Fix:" --prompts-dir "$dir/prompts"
  test_task_path_variants

  dir="$(run_case_dir no-upstream)"
  sed -i 's|https://|http://|g' "$dir/adapters/gemini.md"
  assert_fail_match "insecure adapter docs" "CHK-08.*gemini.md.*Fix:" --prompts-dir "$dir/prompts"

  dir="$(run_case_dir no-docs)"
  printf '# Gemini Adapter\n' >"$dir/adapters/gemini.md"
  assert_fail_match "missing adapter docs" "CHK-08.*gemini.md.*Fix:" --prompts-dir "$dir/prompts"

  dir="$(run_case_dir wrong-upstream)"
  printf '[Other](https://unrelated.example/docs)\n' >"$dir/adapters/gemini.md"
  assert_fail_match "unrelated HTTPS link" "CHK-08.*gemini.md.*Fix:" --prompts-dir "$dir/prompts"

  for phrase in 'Reasonably' 'where appropriate' 'as needed' 'serves as' 'boasts'; do
    dir="$(run_case_dir "filler-$phrase")"
    printf '\nUse %s in prose.\n' "$phrase" >>"$dir/prompts/references/guide.md"
    assert_fail_match "filler: $phrase" "CHK-01.*guide.md.*Fix:" --prompts-dir "$dir/prompts"
  done

  local rule='Keep every verified record in the shared archive until the review ends.'
  test_duplicate_rule_emphasis "$rule"
  dir="$(run_case_dir repeated-rule)"
  mkdir "$dir/prompts/workflows"
  printf '\n[Review](workflows/review.md)\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  printf '\n%s\n%s\n' "$rule" "$rule" >>"$dir/prompts/references/guide.md"
  printf '# %s\n\n~~~text\n%s\n~~~\n' "$rule" "$rule" >"$dir/prompts/workflows/review.md"
  printf '\n%s.\n' "${rule% ends.}" | tee -a "$dir/prompts/references/guide.md" >>"$dir/prompts/workflows/review.md"
  assert_pass "eleven words, same file, heading and code are exempt" --prompts-dir "$dir/prompts"
  printf '\nCheck this first. Keep **every** verified record in the\nshared  archive until the REVIEW ends!\n' >>"$dir/prompts/workflows/review.md"
  assert_fail_match "normalized twelve-word rule in two files" "CHK-11.*review.md.*guide.md.*Fix:" --prompts-dir "$dir/prompts"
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

  dir="$(run_case_dir model-token-grok)"
  printf '\nBenchmark against grok-3 for speed.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "grok-3 static model token in prompt.md fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-codex)"
  add_codex_adapter_fixture "$dir"
  printf '\nRun codex-5 in batch mode.\n' >>"$dir/adapters/codex.md"
  assert_fail_match "codex-5 static model token in codex adapter fails" \
    "static model token" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir model-token-claude-codename)"
  printf '\nPrefer claude-aurora-4 for synthesis.\n' >>"$dir/adapters/claude-code.md"
  assert_fail_match "claude-<name>-<ver> static model token in claude-code adapter fails" \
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

  dir="$(run_case_dir bare-directory-raw-url)"
  printf '\n- Prompts base: %s/prompts\n' "$RAW_BASE" >>"$dir/starters/remote-fetch-task.md"
  assert_fail_match "bare directory raw URL in starter fails" \
    "bare non-file starter raw URL" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bare-template-raw-url)"
  printf '\n- Overlay: %s/tasks/sample-task/harnesses/<harness-slug>.md\n' "$RAW_BASE" >>"$dir/tasks/sample-task/README.md"
  assert_fail_match "bare template raw URL in task README.md fails" \
    "bare non-file task raw URL" \
    --prompts-dir "$dir/prompts"
}

test_parameter_parity_drift() {
  local dir
  dir="$(run_case_dir param-default-drift)"
  replace_literal_in_file "$dir/tasks/sample-task/README.md" "\`read-only\` | \`read-only\`" "\`apply\` | \`read-only\`"
  assert_fail_match "parameter default drift between README.md and prompt.md fails" \
    "parameter OUTPUT_MODE default drift" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-missing-readme)"
  insert_after_literal_in_file "$dir/tasks/sample-task/prompt.md" '## Parameters' "- \`EXTRA_FLAG\`: \`false\`"
  assert_fail_match "parameter missing from slice README.md fails" \
    "parameter EXTRA_FLAG in .* missing from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-malformed-unbackticked)"
  replace_literal_in_file "$dir/tasks/sample-task/prompt.md" "- \`OUTPUT_MODE\`: \`read-only\`" "- \`OUTPUT_MODE\`: read-only"
  replace_literal_in_file "$dir/tasks/sample-task/README.md" "| \`OUTPUT_MODE\` | \`read-only\` |" "| \`OUTPUT_MODE\` | apply |"
  assert_fail_match "unbackticked parameter default drift fails" \
    "malformed parameter" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-missing-catalog)"
  replace_literal_in_file "$dir/tasks/README.md" "\`PAGINATION_STYLE\`, " ''
  assert_fail_match "parameter missing from tasks/README.md fails" \
    "task catalog Key Parameters .* differ from" \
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

test_end_to_end_merge_gate() {
  local dir gate='Do not merge, enable auto-merge, or join a merge queue until every required check and every review the repository runs has passed.'
  dir="$(run_case_dir end-to-end-without-merge-gate)"
  insert_after_literal_in_file "$dir/tasks/sample-task/prompt.md" "- \`OUTPUT_MODE\`" "- \`DELIVERY_MODE\`: \`end-to-end\` (\`end-to-end\` | \`ask-before-merge\`)"
  insert_after_literal_in_file "$dir/tasks/sample-task/README.md" "| \`OUTPUT_MODE\`" "| \`DELIVERY_MODE\` | \`end-to-end\` | \`end-to-end\` |"
  replace_literal_in_file "$dir/tasks/README.md" "\`OUTPUT_MODE\` |" "\`OUTPUT_MODE\`, \`DELIVERY_MODE\` |"
  assert_fail_match "task defaulting to end-to-end without the merge gate fails" \
    "defaults to end-to-end without the merge gate" \
    --prompts-dir "$dir/prompts"

  printf '\n%s\n' "$gate" >>"$dir/tasks/sample-task/prompt.md"
  assert_pass "task defaulting to end-to-end with the merge gate passes" \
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

test_byte_caps_catch_long_lines() {
  local dir long_line
  long_line="$(printf 'word %.0s' {1..2000})"

  dir="$(run_case_dir oversized-reference)"
  printf '\n- %s\n' "$long_line" >>"$dir/prompts/references/guide.md"
  assert_fail_match "reference over the byte cap in one line fails with Fix hint" \
    "guide.md exceeds 8000-byte cap.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir oversized-root)"
  printf '\n- %s\n' "$long_line" >>"$dir/prompts/ROOT.md"
  assert_fail_match "ROOT.md over the byte cap in one line fails with Fix hint" \
    "ROOT.md exceeds 4500-byte cap.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir oversized-standalone)"
  printf '\n- %s\n' "$long_line" >>"$dir/starters/standalone-universal.md"
  assert_fail_match "standalone-universal.md over the byte cap fails with Fix hint" \
    "standalone-universal.md exceeds 3000-byte cap.*Fix:" \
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
  add_adapter_fixture "$1" codex 'OpenAI Codex CLI and ChatGPT' https://learn.chatgpt.com/docs/codex/cli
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

test_cursor_adapter_isolation() {
  local dir
  dir="$(run_case_dir cursor-baseline)"
  add_adapter_fixture "$dir" cursor 'Cursor Grok Build' https://docs.grok.com/build
  assert_pass "cursor adapter referencing Grok Build passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir grok-vendor-leak)"
  printf '\nRun grok here.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "grok leak in prompt.md fails" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir claude-mentions-grok)"
  printf '\nDo not mention grok here.\n' >>"$dir/adapters/claude-code.md"
  assert_fail_match "claude-code adapter mentioning grok fails" \
    "cross-vendor reference in adapter" \
    --prompts-dir "$dir/prompts"
}

add_vocabulary_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/vocabulary/design" "$dir/prompts/vocabulary/flows"

  cat >"$dir/prompts/vocabulary/README.md" <<'EOF'
# Domain Vocabulary

## Domains

| Domain | Family | Index | Slices | Covers |
| :--- | :--- | :--- | :--- | :--- |
| Visual Design | Product Experience | [design/README.md](design/README.md) | 2 | Typography, color |

## Guided Flows

End-to-end 6-stage lifecycle maps: open [flows/README.md](flows/README.md) to pick a project archetype.

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| UI Craft | `typography`, `color-design` | Visual fundamentals |
EOF

  cat >"$dir/prompts/vocabulary/flows/README.md" <<'EOF'
# Guided Flows

## Flow Index

| Archetype | File | Stages | Best For |
| :--- | :--- | :--- | :--- |
| Web Application | [web-application.md](web-application.md) | 6 | Interactive web interfaces |
EOF

  cat >"$dir/prompts/vocabulary/flows/web-application.md" <<'EOF'
# Web Application

Web UI delivery lifecycle.

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Frame | Scope | Product Lead | [typography](../design/typography.md) | Brief approved |
| 1. Pre-Vis | Align | Designer | [color-design](../design/color-design.md) | Mockup approved |
| 2. Architect | Contracts | Staff Engineer | [typography](../design/typography.md) | Tokens locked |
| 3. Build | Deliver | Frontend Engineer | [color-design](../design/color-design.md) | Build green |
| 4. Verify | Check | QA Engineer | [typography](../design/typography.md) | Zero defects |
| 5. Operate | Sustain | SRE | [color-design](../design/color-design.md) | Telemetry nominal |
EOF

  cat >"$dir/prompts/vocabulary/design/README.md" <<'EOF'
# Visual Design

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Typography | [typography.md](typography.md) | Web | `color-design` | Type scales and rhythm |
| Color Design | [color-design.md](color-design.md) | Web | `typography` | Palettes and contrast |
EOF

  cat >"$dir/prompts/vocabulary/design/typography.md" <<'EOF'
# Typography

## Scale

- Modular scale
- Optical sizing
EOF

  cat >"$dir/prompts/vocabulary/design/color-design.md" <<'EOF'
# Color Design

## Contrast

- Perceptual contrast
- Semantic tokens
EOF
}

test_vocabulary_integration() {
  local dir
  dir="$(run_case_dir vocab-three-hop-pass)"
  add_vocabulary_fixture "$dir"
  assert_pass "controlled 3-hop vocabulary index, domain sub-index, slices, and Presets pass without a ROOT.md link" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-root-index-link-pass)"
  add_vocabulary_fixture "$dir"
  printf '| Domain terminology | [vocabulary/README.md](vocabulary/README.md) |\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  assert_pass "single ROOT.md Read When link to vocabulary/README.md passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-root-duplicate-index-link)"
  add_vocabulary_fixture "$dir"
  printf '| Domain terminology | [vocabulary/README.md](vocabulary/README.md) |\n' >>"$dir/prompts/ROOT.md"
  printf '| Extra terminology | [vocabulary/README.md](vocabulary/README.md) |\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  assert_fail_match "duplicate ROOT.md links to vocabulary/README.md fail" \
    "links vocabulary/README.md more than once" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-root-deep-slice-link)"
  add_vocabulary_fixture "$dir"
  printf '| Typography | [vocabulary/design/typography.md](vocabulary/design/typography.md) |\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  assert_fail_match "ROOT.md linking directly to a vocabulary slice fails" \
    "may only link vocabulary/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-root-flows-link)"
  add_vocabulary_fixture "$dir"
  printf '| Flows | [vocabulary/flows/README.md](vocabulary/flows/README.md) |\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  assert_fail_match "ROOT.md linking directly to vocabulary/flows/README.md fails" \
    "may only link vocabulary/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-core-vendor-leak)"
  add_vocabulary_fixture "$dir"
  printf '\n- Claude styling token\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "vocabulary slice stays inside core_files vendor checks" \
    "vendor or tool reference in core file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-core-shouting)"
  add_vocabulary_fixture "$dir"
  printf '\n- ALWAYS set line height\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "vocabulary slice stays inside core_files shouting checks" \
    "all-caps shouting marker" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-core-secondary-shouting)"
  add_vocabulary_fixture "$dir"
  printf '\n- MANDATORY grid alignment\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "secondary all-caps shouting marker fails core shouting checks" \
    "all-caps shouting marker" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir vocab-validator-propagates-failure)"
  add_vocabulary_fixture "$dir"
  printf '# Stray\n\n- Stray term\n' >"$dir/prompts/vocabulary/stray.md"
  assert_fail_match "check-vocabulary.sh failures propagate through check-prompts.sh" \
    "stray markdown file in vocabulary/ root" \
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

test_prompt_miner_unit_tests() {
  if (cd "$REPO_ROOT" && python3 -m unittest tests/test_mine_prompts.py); then
    passed=$((passed + 1))
    printf 'PASS: prompt miner unit tests pass\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: prompt miner unit tests failed\n' >&2
  fi
}

main() {
  make_baseline_fixture "$FIXTURE_TEMPLATE"

  test_clean_repository
  test_prompt_guards
  test_clean_baseline_and_cursor_pagination
  test_runs_through_symlink "$VALIDATOR"
  test_vendor_leak_in_prompt
  test_cursorrules_and_cursor_ide_catch
  test_static_model_tokens
  test_org_leaks_across_core_and_adapters
  test_raw_base_url_parameterization "$RAW_BASE" "$REPO_ROOT"
  test_host_paths_and_private_ips
  test_antigravity_gemini_mutual_isolation
  test_codex_and_gemini_adapter_isolation
  test_cursor_adapter_isolation
  test_cross_vendor_bleed_in_harness
  test_unregistered_harness_slug
  test_uncataloged_slice
  test_stray_file_path_bypass
  test_broken_depth2_parent_link
  test_broken_quick_use_raw_url
  test_parameter_parity_drift
  test_symlinked_file
  test_symlinked_content_root
  test_host_path_in_verbatim
  test_standalone_universal_leaks
  test_engineering_rules_starter
  test_standalone_universal_ask_first_stops
  test_end_to_end_merge_gate
  test_closed_set_category_and_slot
  test_slice_readme_unlinked_prompt
  test_prompts_readme_toc_check
  test_byte_caps_catch_long_lines
  test_byte_toc_backtick_chains_and_q1_leaks
  test_explicit_tasks_dir_flag
  test_vocabulary_integration
  test_guides_catalog_and_boundary_exemption
  test_guides_safety_and_links
  test_cards_slice_validation
  test_kernel_validation "$REPO_ROOT"
  test_prompt_miner_unit_tests
  test_preloader_fails_closed
  test_pre_pr_check_node_version_guard "$REPO_ROOT" "$TMP_ROOT"

  finish_tests
}

main "$@"
