# shellcheck shell=bash

test_kernel_validation() {
  local root="$1" dir prompts starters kernel file leak expected
  dir="$(run_case_dir kernel)"
  prompts="$dir/prompts"
  starters="$dir/starters"
  kernel="$prompts/kernel.json"
  add_cards_fixture "$dir"
  add_vocabulary_fixture "$dir"
  cp "$root/prompts/"kernel{,.schema}.json "$prompts/"
  cp "$root/prompts/cards/"{engineering-rules,rules-check}.md "$prompts/cards/"
  cp "$root/starters/engineering-rules.md" "$starters/"
  printf '%s\n' '- [engineering-rules.md](engineering-rules.md)' >>"$starters/README.md"
  for file in engineering-rules rules-check; do
    printf '| %s | [%s.md](%s.md) | Rules | On demand | [ROOT.md](../ROOT.md) |\n' "\`0 Discover\`" "$file" "$file" >>"$prompts/cards/README.md"
  done

  assert_pass "kernel validates in a fixture without local tools" --prompts-dir "$prompts"
  mv "$starters" "$dir/elsewhere"
  assert_pass "kernel honors an explicit starters directory" --prompts-dir "$prompts" --starters-dir "$dir/elsewhere"
  mv "$dir/elsewhere" "$starters"

  for file in "$kernel" "$prompts/kernel.schema.json"; do
    mv "$file" "$file.bak"
    assert_fail_match "missing ${file##*/} fails" "missing .*/${file##*/}" --prompts-dir "$prompts"
    mv "$file.bak" "$file"
  done

  replace_literal_in_file "$kernel" '"schemaVersion": 1' '"schemaVersion": 2'
  assert_fail_match "kernel schema violation fails" 'schemaVersion: expected 1' --prompts-dir "$prompts"
  cp "$root/prompts/kernel.json" "$kernel"
  replace_literal_in_file "$kernel" '"maxBytes": 4600' '"maxBytes": 100'
  assert_fail_match "kernel starter budget overflow fails" 'bytes, budget 100' --prompts-dir "$prompts"
  cp "$root/prompts/kernel.json" "$kernel"

  for file in starters prompts/cards; do
    printf '\n' >>"$dir/$file/engineering-rules.md"
    assert_fail_match "kernel drift in $file fails" "$file/engineering-rules.md drifted" --prompts-dir "$prompts"
    cp "$root/$file/engineering-rules.md" "$dir/$file/"
  done

  printf 'universal-kernel\n' >"$dir/deny"
  assert_fail_match "deny file covers kernel data" 'deny-file pattern matched in .*kernel.json' \
    --prompts-dir "$prompts" --deny-file "$dir/deny"

  while IFS='|' read -r leak expected; do
    cp "$root/prompts/kernel.json" "$kernel"
    replace_literal_in_file "$kernel" 'Engineering Kernel' "$leak"
    assert_fail_match "kernel rejects $expected" "$expected .*kernel.json" --prompts-dir "$prompts"
  done <<'CASES'
IMPORTANT|all-caps shouting marker
Where appropriate|vague wording
OpenAI|vendor or tool reference
melodic-software|org or repository literal
gh preflight|org-specific tool
Amazon S3|vendor SDK
ReadOnlySpan|language-specific runtime token
sonnet|static model token
CASES

  cp "$root/prompts/kernel.json" "$kernel"
  replace_literal_in_file "$kernel" 'Engineering Kernel' "/home/""someone"
  assert_fail_match "kernel rejects host paths" "host filesystem path in .*kernel.json" --prompts-dir "$prompts"
  cp "$root/prompts/kernel.json" "$kernel"
  printf '\n' >>"$prompts/references/guide.md"
  grep '^- ' "$starters/engineering-rules.md" >>"$prompts/references/guide.md"
  assert_fail_match "duplicate kernel rule in a spoke fails" 'CHK-11.*engineering-rules.md.*guide.md' --prompts-dir "$prompts"
}
