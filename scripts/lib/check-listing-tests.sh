# shellcheck shell=bash

test_failed_listing_stops() {
  local dir area
  dir="$(run_case_dir failed-listing)"
  mkdir -p "$dir/guides"
  printf '# Guides\n' >"$dir/guides/README.md"
  for area in prompts adapters starters tasks guides; do
    assert_listing_failure_stops "failed listing of Markdown files in $area/ stops" \
      "find $dir/$area -type f -name *.md" --prompts-dir "$dir/prompts"
  done
  assert_listing_failure_stops "failed listing of symlinks stops" \
    "find $dir/prompts $dir/adapters $dir/starters $dir/tasks $dir/guides -type l" --prompts-dir "$dir/prompts"
  assert_listing_failure_stops "failed listing of starter files stops" \
    "find $dir/starters -type f" --prompts-dir "$dir/prompts"
  assert_listing_failure_stops "failed listing of task files stops" \
    "find $dir/tasks -type f" --prompts-dir "$dir/prompts"
  assert_listing_failure_stops "failed listing of task slices stops" \
    "find $dir/tasks -mindepth 1 -maxdepth 1 -type d" --prompts-dir "$dir/prompts"
}
