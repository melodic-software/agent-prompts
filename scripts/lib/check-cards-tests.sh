# shellcheck shell=bash

add_cards_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/cards"
  cat >"$dir/prompts/cards/README.md" <<'EOF'
# Injectable Prompt Cards

| Stage | Card | Title | When to Use | Background |
| :--- | :--- | :--- | :--- | :--- |
| `0 Discover` | [ground-truth.md](ground-truth.md) | Empirical grounding | Decisions and research | [ROOT.md](../ROOT.md) |
EOF
  cat >"$dir/prompts/cards/ground-truth.md" <<'EOF'
Ground every decision in verifiable evidence:

- Inspect live files, outputs, and official primary sources before acting.
- Mark unchecked claims `UNVERIFIED`.
EOF
}

test_cards_slice_validation() {
  local dir
  dir="$(run_case_dir cards-valid-pass)"
  add_cards_fixture "$dir"
  assert_pass "valid prompts/cards catalog and atomic card pass without a ROOT.md link" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-guide-background-pass)"
  add_cards_fixture "$dir"
  mkdir -p "$dir/guides"
  printf '# Guides\n\n- [Methods](methods.md)\n' >"$dir/guides/README.md"
  printf '# Methods\n\n## Research\n\nOpen the source.\n' >"$dir/guides/methods.md"
  replace_literal_in_file "$dir/prompts/cards/README.md" '[ROOT.md](../ROOT.md)' '[Research (Methods)](../../guides/methods.md#research)'
  assert_pass "card row whose Background is a section of a guide passes" \
    --prompts-dir "$dir/prompts" --guides-dir "$dir/guides"

  dir="$(run_case_dir cards-orphan-fail)"
  add_cards_fixture "$dir"
  printf 'Stay focused:\n\n- Keep scope tight.\n' >"$dir/prompts/cards/unlisted.md"
  assert_fail_match "orphan card not listed in prompts/cards/README.md fails" \
    "orphan card not cataloged" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-invalid-stage-fail)"
  add_cards_fixture "$dir"
  sed -i "s/\`0 Discover\`/\`9 Unknown\`/" "$dir/prompts/cards/README.md"
  assert_fail_match "invalid card stage fails catalog check" \
    "invalid card stage" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-em-dash-fail)"
  add_cards_fixture "$dir"
  printf '\n- Keep prose crisp—zero filler.\n' >>"$dir/prompts/cards/ground-truth.md"
  assert_fail_match "em-dash inside card payload fails" \
    "em-dash not permitted in card payload" \
    --prompts-dir "$dir/prompts"

  local term n=0
  for term in 'Keep Ask First boundaries.' 'Act on A, align before B.' 'Fail closed on Class C.'; do
    n=$((n + 1))
    dir="$(run_case_dir "cards-undefined-term-fail-$n")"
    add_cards_fixture "$dir"
    printf '\n- %s\n' "$term" >>"$dir/prompts/cards/ground-truth.md"
    assert_fail_match "card using an undefined term fails: $term" \
      "term only ROOT.md or the kernel defines" \
      --prompts-dir "$dir/prompts"
  done

  dir="$(run_case_dir cards-word-cap-fail)"
  add_cards_fixture "$dir"
  printf 'Word %.0s' {1..100} >"$dir/prompts/cards/ground-truth.md"
  printf '\n' >>"$dir/prompts/cards/ground-truth.md"
  assert_fail_match "card exceeding concise word cap fails" \
    "word concise cap" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-empty-fail)"
  add_cards_fixture "$dir"
  : >"$dir/prompts/cards/ground-truth.md"
  assert_fail_match "empty card fails" \
    "empty card" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-duplicate-row-fail)"
  add_cards_fixture "$dir"
  sed -i '/ground-truth.md/p' "$dir/prompts/cards/README.md"
  assert_fail_match "card listed twice fails" \
    "duplicate card row" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-no-trigger-fail)"
  add_cards_fixture "$dir"
  replace_literal_in_file "$dir/prompts/cards/README.md" 'Decisions and research' ''
  assert_fail_match "card row without a trigger fails" \
    "orphan card not cataloged" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cards-background-is-card-fail)"
  add_cards_fixture "$dir"
  replace_literal_in_file "$dir/prompts/cards/README.md" '[ROOT.md](../ROOT.md)' '[ground-truth.md](ground-truth.md)'
  assert_fail_match "card row whose Background is a card fails" \
    "orphan card not cataloged" \
    --prompts-dir "$dir/prompts"
}
