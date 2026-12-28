# shellcheck shell=bash

test_runs_through_symlink() {
  local validator="$1" dir
  dir="$(run_case_dir symlinked-validator)"
  ln -s "$validator" "$dir/check-prompts"
  VALIDATOR_LINK="$dir/check-prompts" assert_pass "validator started through a symlink finds its helpers" \
    --prompts-dir "$dir/prompts"
}

test_symlinked_file() {
  local dir
  dir="$(run_case_dir symlinked-verbatim)"
  mv "$dir/tasks/sample-task/verbatim.md" "$dir/outside.md"
  ln -s "$dir/outside.md" "$dir/tasks/sample-task/verbatim.md"
  assert_fail_match "symlinked verbatim.md fails" \
    "symlink skips every content check" \
    --prompts-dir "$dir/prompts"
}

test_symlinked_content_root() {
  local dir
  dir="$(run_case_dir symlinked-tasks-root)"
  mv "$dir/tasks" "$dir/outside"
  ln -s "$dir/outside" "$dir/tasks"
  assert_fail_match "symlinked tasks/ fails" \
    "symlink skips every content check: .*/tasks " \
    --prompts-dir "$dir/prompts"
}
