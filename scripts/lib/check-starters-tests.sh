# shellcheck shell=bash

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

test_standalone_universal_ask_first_stops() {
  local dir
  dir="$(run_case_dir standalone-missing-stop)"
  delete_lines_containing "$dir/starters/standalone-universal.md" 'External posts or installing host tools.'
  assert_fail_match "standalone-universal.md missing a ROOT.md Ask First stop fails" \
    "missing Ask First stop from .*ROOT.md: - External posts or installing host tools." \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-reworded-stop)"
  replace_literal_in_file "$dir/starters/standalone-universal.md" 'outside task scope.' 'when they seem risky.'
  assert_fail_match "standalone-universal.md rewording a ROOT.md Ask First stop fails" \
    "missing Ask First stop from .*ROOT.md: - Destructive actions outside task scope." \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-without-stops)"
  delete_lines_containing "$dir/prompts/ROOT.md" '### Ask First'
  sync_fixture_self_contained "$dir"
  assert_fail_match "ROOT.md without Ask First stops fails" \
    "has no Ask First stops" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-core-parity-drift)"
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

### Never

- Fabricate output.

## Symptom Triage

- Report missing items verbatim.

## Read When

| Trigger | Read |
| :--- | :--- |
| General | [references/guide.md](references/guide.md) |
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

### Never

- Fabricate output.

---

## Overrides

## Task
EOF
  assert_pass "standalone-universal.md matching ROOT.md Core Invariants + Boundaries passes" \
    --prompts-dir "$dir/prompts"

  replace_literal_in_file "$dir/starters/standalone-universal.md" 'Verify live state verbatim.' 'Guess from memory.'
  assert_fail_match "standalone-universal.md drifting from ROOT.md Core Invariants fails" \
    "Core Invariants \+ Boundaries drifted from" \
    --prompts-dir "$dir/prompts"
}
