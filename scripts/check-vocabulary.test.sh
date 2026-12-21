#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
readonly REPO_ROOT
readonly VALIDATOR="$SCRIPT_DIR/check-vocabulary.sh"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

passed=0
failed=0

make_vocab_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/vocabulary/design" "$dir/prompts/vocabulary/ux" "$dir/prompts/references"

  cat >"$dir/prompts/references/guide.md" <<'EOF'
# Guide

Reference document.
EOF

  cat >"$dir/prompts/vocabulary/README.md" <<'EOF'
# Domain Vocabulary

## Domains

| Domain | Index | Slices | Covers |
| :--- | :--- | :--- | :--- |
| Visual Design | [design/README.md](design/README.md) | 2 | Typography and color |
| UX and Product | [ux/README.md](ux/README.md) | 1 | Usability fundamentals |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| UI Craft | `typography`, `color-design`, `usability` | Building visual interfaces |
EOF

  cat >"$dir/prompts/vocabulary/design/README.md" <<'EOF'
# Visual Design

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Typography | [typography.md](typography.md) | UI, Editorial | `color-design`, `usability` | Type scales and rhythm |
| Color Design | [color-design.md](color-design.md) | UI, Visual | `typography`, `usability` | Palettes and contrast |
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

  cat >"$dir/prompts/vocabulary/ux/README.md" <<'EOF'
# UX and Product

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Usability | [usability.md](usability.md) | UX, Universal | `typography`, `color-design` | Heuristics and learnability |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Usability Audit | `usability`, `typography` | Evaluating friction and legibility |
EOF

  cat >"$dir/prompts/vocabulary/ux/usability.md" <<'EOF'
# Usability

## Heuristics

- Error prevention
- Recognition over recall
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
  make_vocab_fixture "$dir"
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

test_real_repository() {
  assert_pass "real repository vocabulary passes check-vocabulary.sh" \
    --prompts-dir "$REPO_ROOT/prompts"
}

test_clean_three_hop_baseline() {
  local dir
  dir="$(run_case_dir clean-baseline)"
  assert_pass "clean 3-hop baseline with cross-domain Related and domain-local Presets passes" \
    --prompts-dir "$dir/prompts"
}

test_root_index_rules() {
  local dir
  dir="$(run_case_dir missing-root-readme)"
  rm -f "$dir/prompts/vocabulary/README.md"
  assert_fail_match "missing vocabulary/README.md fails" \
    "missing vocabulary catalog" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-domains-heading)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '## Domains' '## Categories'
  assert_fail_match "missing ## Domains heading in vocabulary/README.md fails" \
    "missing ## Domains section" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-presets-section)"
  truncate_from_line "$dir/prompts/vocabulary/README.md" '## Presets'
  assert_fail_match "missing ## Presets section in vocabulary/README.md fails" \
    "missing or empty ## Presets table" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-escapes-vocab)"
  printf '\nSee [guide](../references/guide.md).\n' >>"$dir/prompts/vocabulary/README.md"
  assert_fail_match "vocabulary/README.md link escaping vocabulary/ fails" \
    "vocabulary index link outside vocabulary/<domain>/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-direct-slice-link)"
  printf '\nDirect [typography.md](design/typography.md).\n' >>"$dir/prompts/vocabulary/README.md"
  assert_fail_match "vocabulary/README.md linking directly to <domain>/<slug>.md fails" \
    "vocabulary index link outside vocabulary/<domain>/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-slice-count-mismatch)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 9 | Typography'
  assert_fail_match "declared slice count mismatch in ## Domains fails" \
    "slice count mismatch" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir orphan-domain-dir)"
  mkdir -p "$dir/prompts/vocabulary/audio"
  cat >"$dir/prompts/vocabulary/audio/README.md" <<'EOF'
# Audio

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Audio DSP | [audio-dsp.md](audio-dsp.md) | Audio | `usability` | Signal processing |
EOF
  printf '# Audio DSP\n\n- Biquad filters\n' >"$dir/prompts/vocabulary/audio/audio-dsp.md"
  assert_fail_match "orphan domain folder not linked from vocabulary/README.md fails" \
    "orphan domain index not linked from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-domain-readme)"
  rm -f "$dir/prompts/vocabulary/ux/README.md"
  assert_fail_match "domain folder missing README.md fails" \
    "missing domain vocabulary index" \
    --prompts-dir "$dir/prompts"
}

test_stray_root_md_and_depth_two() {
  local dir
  dir="$(run_case_dir stray-root-md)"
  printf '# Stray\n\n- Stray term\n' >"$dir/prompts/vocabulary/stray.md"
  assert_fail_match "stray .md file in vocabulary/ root fails" \
    "stray markdown file in vocabulary/ root" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir depth-two-subfolder)"
  mkdir -p "$dir/prompts/vocabulary/design/nested"
  printf '# Nested\n\n- Nested term\n' >"$dir/prompts/vocabulary/design/nested/extra.md"
  assert_fail_match "depth-2 subfolder under vocabulary/<domain>/ fails" \
    "nested subdirectory not permitted under vocabulary domain" \
    --prompts-dir "$dir/prompts"
}

test_slug_validation_and_global_collision() {
  local dir
  dir="$(run_case_dir compound-slice-and)"
  printf '# Foo and Bar\n\n- Unique alpha\n' >"$dir/prompts/vocabulary/design/foo-and-bar.md"
  # shellcheck disable=SC2016  # literal backticks match markdown slice table row
  insert_after_literal_in_file "$dir/prompts/vocabulary/design/README.md" 'color-design.md' '| Foo and Bar | [foo-and-bar.md](foo-and-bar.md) | UI | `typography` | Compound |'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "compound slice filename with -and- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir compound-slice-or)"
  printf '# Foo or Bar\n\n- Unique beta\n' >"$dir/prompts/vocabulary/design/foo-or-bar.md"
  # shellcheck disable=SC2016  # literal backticks match markdown slice table row
  insert_after_literal_in_file "$dir/prompts/vocabulary/design/README.md" 'color-design.md' '| Foo or Bar | [foo-or-bar.md](foo-or-bar.md) | UI | `typography` | Compound |'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "compound slice filename with -or- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir compound-domain-dir)"
  mkdir -p "$dir/prompts/vocabulary/ux-and-ui"
  cat >"$dir/prompts/vocabulary/ux-and-ui/README.md" <<'EOF'
# UX and UI

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Flows | [flows.md](flows.md) | UX | `usability` | Flow diagrams |
EOF
  printf '# Flows\n\n- Branching paths\n' >"$dir/prompts/vocabulary/ux-and-ui/flows.md"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'ux/README.md' '| UX and UI | [ux-and-ui/README.md](ux-and-ui/README.md) | 1 | Compound domain |'
  assert_fail_match "compound domain directory with -and- fails" \
    "compound vocabulary domain directory not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir global-slug-collision)"
  printf '# Duplicate Typography\n\n- Distinct bullet\n' >"$dir/prompts/vocabulary/ux/typography.md"
  # shellcheck disable=SC2016  # literal backticks match markdown slice table row
  insert_after_literal_in_file "$dir/prompts/vocabulary/ux/README.md" 'usability.md' '| Typography | [typography.md](typography.md) | UX | `usability` | Duplicate slug |'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 1 | Usability' '| 2 | Usability'
  assert_fail_match "global slug collision across two domains fails" \
    "duplicate vocabulary slug 'typography' across domains" \
    --prompts-dir "$dir/prompts"
}

test_domain_subindex_tables_and_related() {
  local dir
  dir="$(run_case_dir domain-escapes-link)"
  printf '\nCross link [usability.md](../ux/usability.md).\n' >>"$dir/prompts/vocabulary/design/README.md"
  assert_fail_match "domain sub-index linking outside its own folder fails" \
    "domain index link outside vocabulary/design/<slug>.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir orphan-slice)"
  printf '# Layout\n\n- Spatial rhythm\n' >"$dir/prompts/vocabulary/design/layout.md"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "orphan slice not listed in domain README.md fails" \
    "orphan vocabulary slice not linked from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bad-column-count)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Type scales and rhythm |' ''
  assert_fail_match "slice table row without 5 columns fails" \
    "slice table row must have 5 columns" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-table-cell)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| UI, Editorial |' '|   |'
  assert_fail_match "slice table row with empty cell fails" \
    "slice table row has empty column" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir unknown-related-slug)"
  # shellcheck disable=SC2016  # literal backticks match markdown Related slug
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`usability` | Type scales' '`nonexistent-slug` | Type scales'
  assert_fail_match "unknown Related slug in domain README.md fails" \
    "unknown Related vocabulary slug 'nonexistent-slug'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir self-referential-related)"
  # shellcheck disable=SC2016  # literal backticks match markdown Related slug
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`color-design`, `usability`' '`typography`, `usability`'
  assert_fail_match "self-referential Related slug in domain README.md fails" \
    "self-referential Related slug 'typography'" \
    --prompts-dir "$dir/prompts"
}

test_presets_root_and_domain_local() {
  local dir
  dir="$(run_case_dir preset-escaped-pipe)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" 'Building visual interfaces' 'Building visual \| layout interfaces'
  assert_pass "escaped pipe in ## Presets summary column parses cleanly" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-unknown-slug)"
  # shellcheck disable=SC2016  # literal backticks match markdown preset slug
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`color-design`' '`missing-domain`'
  assert_fail_match "unknown slug in root ## Presets fails" \
    "unknown vocabulary preset slug 'missing-domain'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-empty-col)"
  # shellcheck disable=SC2016  # literal backticks match markdown preset slugs
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`typography`, `color-design`, `usability`' ''
  assert_fail_match "empty Vocabularies column in root ## Presets fails" \
    "preset row missing vocabulary slugs" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-domain-local-broken-slug)"
  # shellcheck disable=SC2016  # literal backticks match markdown preset slug
  replace_literal_in_file "$dir/prompts/vocabulary/ux/README.md" '`usability`, `typography`' '`usability`, `ghost-slug`'
  assert_fail_match "broken slug in domain-local ## Presets fails" \
    "unknown vocabulary preset slug 'ghost-slug'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-duplicate-name)"
  replace_literal_in_file "$dir/prompts/vocabulary/ux/README.md" '| Usability Audit |' '| UI Craft |'
  assert_fail_match "duplicate preset name across root and domain-local ## Presets fails" \
    "duplicate vocabulary preset 'UI Craft'" \
    --prompts-dir "$dir/prompts"
}

test_slice_links_and_duplicate_bullets() {
  local dir
  dir="$(run_case_dir slice-cross-file-link)"
  printf '\n- See [color-design.md](color-design.md)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "cross-file link inside vocabulary/<domain>/<slug>.md fails" \
    "spoke-to-spoke link in" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cross-file-duplicate-bullet)"
  printf '\n-   modular   scale  \n' >>"$dir/prompts/vocabulary/ux/usability.md"
  assert_fail_match "cross-file duplicate normalized bullet across vocabulary slices fails" \
    "duplicate vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-slices-cell)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 |' '| |'
  assert_fail_match "empty Slices cell in ## Domains fails" \
    "missing slice count for domain" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir relative-parent-prompts-dir)"
  local sub_cwd="$dir/nested"
  mkdir -p "$sub_cwd"
  if (cd "$sub_cwd" && "$VALIDATOR" --prompts-dir ../prompts >/dev/null 2>&1); then
    printf 'PASS: relative ../prompts path resolves cleanly\n'
    passed=$((passed + 1))
  else
    printf 'FAIL: relative ../prompts path resolves cleanly\n'
    failed=$((failed + 1))
  fi
}

main() {
  test_real_repository
  test_clean_three_hop_baseline
  test_root_index_rules
  test_stray_root_md_and_depth_two
  test_slug_validation_and_global_collision
  test_domain_subindex_tables_and_related
  test_presets_root_and_domain_local
  test_slice_links_and_duplicate_bullets

  printf 'test-summary\tpassed=%s\tfailed=%s\n' "$passed" "$failed"
  if ((failed == 0)); then
    exit 0
  fi
  exit 1
}

main "$@"
