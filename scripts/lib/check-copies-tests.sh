# shellcheck shell=bash

test_task_copy_drift() {
  local dir
  dir="$(run_case_dir param-default-drift)"
  replace_literal_in_file "$dir/tasks/sample-task/README.md" "\`read-only\` | \`read-only\`" "\`apply\` | \`read-only\`"
  assert_fail_match "parameter default drift between README.md and prompt.md fails" \
    "sample-task/README.md drifted from .*sample-task/prompt.md.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-missing-readme)"
  insert_after_literal_in_file "$dir/tasks/sample-task/prompt.md" '## Parameters' "- \`EXTRA_FLAG\`: \`false\` (\`false\` | \`true\`)"
  assert_fail_match "parameter missing from slice README.md fails" \
    "sample-task/README.md drifted from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-malformed-unbackticked)"
  replace_literal_in_file "$dir/tasks/sample-task/prompt.md" "- \`OUTPUT_MODE\`: \`read-only\`" "- \`OUTPUT_MODE\`: read-only"
  assert_fail_match "unbackticked parameter default fails" \
    "malformed parameter in .*sample-task/prompt.md.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-missing-catalog)"
  replace_literal_in_file "$dir/tasks/README.md" "\`PAGINATION_STYLE\`, " ''
  assert_fail_match "parameter missing from tasks/README.md fails" \
    "tasks/README.md drifted from the task folders.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-without-allowed-values)"
  replace_literal_in_file "$dir/tasks/sample-task/prompt.md" " (\`read-only\` | \`apply\`)" ''
  assert_fail_match "parameter without allowed values fails" \
    "parameter OUTPUT_MODE in .* has no allowed values.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir param-agent-instruction)"
  replace_literal_in_file "$dir/tasks/sample-task/prompt.md" " (\`read-only\` | \`apply\`)" " (\`read-only\` | \`apply\` — ask before applying)"
  assert_pass "agent instruction after the allowed values stays out of README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir quick-use-hand-edit)"
  replace_literal_in_file "$dir/tasks/sample-task/README.md" 'no summarization or filtering' 'summaries are fine'
  assert_fail_match "hand-edited Quick Use fails" \
    "sample-task/README.md drifted from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir overlay-not-in-catalog)"
  replace_literal_in_file "$dir/tasks/README.md" "\`antigravity\`, " ''
  assert_fail_match "overlay missing from tasks/README.md fails" \
    "tasks/README.md drifted from the task folders" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir last-parameter-removed)"
  printf '## Prompt\n\nAudit list endpoints.\n' >"$dir/tasks/sample-task/prompt.md"
  replace_literal_in_file "$dir/tasks/README.md" "\`PAGINATION_STYLE\`, \`OUTPUT_MODE\`" 'None'
  assert_fail_match "parameter table left after the last parameter is removed fails" \
    "sample-task/README.md drifted from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir catalog-row-spacing)"
  replace_literal_in_file "$dir/tasks/README.md" '| [sample-task]' '|  [sample-task]'
  replace_literal_in_file "$dir/tasks/README.md" "\`PAGINATION_STYLE\`, " ''
  assert_fail_match "catalog drift behind extra spaces fails" \
    "tasks/README.md drifted from the task folders" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-prompt)"
  : >"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "empty prompt.md fails" \
    "sample-task/prompt.md is empty.*Fix:" \
    --prompts-dir "$dir/prompts"
}

test_end_to_end_merge_gate() {
  local dir gate='Do not merge, enable auto-merge, or join a merge queue until every required check and every review the repository runs has passed.'
  dir="$(run_case_dir end-to-end-without-merge-gate)"
  insert_after_literal_in_file "$dir/tasks/sample-task/prompt.md" "- \`OUTPUT_MODE\`" "- \`DELIVERY_MODE\`: \`end-to-end\` (\`end-to-end\` | \`ask-before-merge\`)"
  insert_after_literal_in_file "$dir/tasks/sample-task/README.md" "| \`OUTPUT_MODE\`" "| \`DELIVERY_MODE\` | \`end-to-end\` | \`end-to-end\` \\| \`ask-before-merge\` |"
  replace_literal_in_file "$dir/tasks/README.md" "\`OUTPUT_MODE\` |" "\`OUTPUT_MODE\`, \`DELIVERY_MODE\` |"
  assert_fail_match "task defaulting to end-to-end without the merge gate fails" \
    "defaults to end-to-end without the merge gate" \
    --prompts-dir "$dir/prompts"

  printf '\n%s\n' "$gate" >>"$dir/tasks/sample-task/prompt.md"
  assert_pass "task defaulting to end-to-end with the merge gate passes" \
    --prompts-dir "$dir/prompts"
}
