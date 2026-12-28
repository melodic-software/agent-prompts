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
    "standalone-universal.md drifted from .*ROOT.md.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-reworded-stop)"
  replace_literal_in_file "$dir/starters/standalone-universal.md" 'outside task scope.' 'when they seem risky.'
  assert_fail_match "standalone-universal.md rewording a ROOT.md Ask First stop fails" \
    "standalone-universal.md drifted from .*ROOT.md.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-without-stops)"
  delete_lines_containing "$dir/prompts/ROOT.md" '### Ask First'
  sync_fixture_self_contained "$dir"
  assert_fail_match "ROOT.md without Ask First stops fails" \
    "has no Ask First stops" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-core-parity-drift)"
  replace_literal_in_file "$dir/starters/standalone-universal.md" 'Verify live state verbatim.' 'Guess from memory.'
  assert_fail_match "standalone-universal.md drifting from ROOT.md Core Invariants fails" \
    "standalone-universal.md drifted from .*ROOT.md.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-missing-core-invariants)"
  replace_literal_in_file "$dir/prompts/ROOT.md" '## Core Invariants' '## Core Principles'
  sync_fixture_self_contained "$dir"
  assert_fail_match "ROOT.md missing Core Invariants heading fails closed" \
    "missing '## Core Invariants' section" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir ask-first-outside-core)"
  delete_lines_containing "$dir/prompts/ROOT.md" '### Ask First'
  printf '\n### Ask First\n\n- Destructive actions outside task scope.\n' >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  assert_fail_match "Ask First stops outside the copied core rules fail" \
    "has no Ask First stops in its core rules" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir standalone-without-separator)"
  delete_lines_containing "$dir/starters/standalone-universal.md" '---'
  assert_fail_match "standalone-universal.md without its separator fails" \
    "standalone-universal.md has no '---' after '## Core Invariants'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir self-contained-hand-edit)"
  replace_literal_in_file "$dir/starters/self-contained.md" 'Fabricate output.' 'Fabricate much.'
  assert_fail_match "self-contained.md drifting from ROOT.md fails" \
    "self-contained.md drifted from .*ROOT.md.*Fix:" \
    --prompts-dir "$dir/prompts"
}
