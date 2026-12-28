# shellcheck shell=bash

assert_pre_pr_node_version_result() {
  local repo_root="$1" tmp_root="$2" label="$3" mock_version="$4" expected_rc="$5"
  local bin_dir="$tmp_root/pre-pr-node-$label"
  mkdir -p "$bin_dir"
  cat >"$bin_dir/node" <<EOF
#!/usr/bin/env bash
if [[ "\${1:-}" == "-p" ]]; then
  echo "$mock_version"
  exit 0
fi
echo "unexpected node invocation after version guard: \$*" >&2
exit 99
EOF
  chmod +x "$bin_dir/node"

  local out rc=0
  out="$(PATH="$bin_dir:$PATH" bash "$repo_root/scripts/pre-pr-check.sh" --check-env-only 2>&1)" || rc=$?
  if [[ "$rc" -eq "$expected_rc" ]] && { [[ "$expected_rc" -eq 0 ]] || { [[ "$out" == *"$mock_version"* ]] && [[ "$out" == *".node-version"* ]]; }; }; then
    passed=$((passed + 1))
    printf 'PASS: pre-pr-check Node guard %s (v%s -> rc=%d)\n' "$label" "$mock_version" "$rc"
  else
    failed=$((failed + 1))
    printf 'FAIL: pre-pr-check Node guard %s (v%s -> rc=%d, expected %d): %s\n' "$label" "$mock_version" "$rc" "$expected_rc" "$out" >&2
  fi
}

test_pre_pr_check_node_version_guard() {
  local repo_root="$1" tmp_root="$2" raw major
  raw="$(tr -d '[:space:]' <"$repo_root/.node-version")"
  major="${raw#v}"
  major="${major%%.*}"
  assert_pre_pr_node_version_result "$repo_root" "$tmp_root" "rejects-below-minus2" "$((major - 2)).22.1" 1
  assert_pre_pr_node_version_result "$repo_root" "$tmp_root" "rejects-below-minus1" "$((major - 1)).11.0" 1
  assert_pre_pr_node_version_result "$repo_root" "$tmp_root" "accepts-required" "${major}.24.0" 0
  assert_pre_pr_node_version_result "$repo_root" "$tmp_root" "accepts-above" "$((major + 1)).0.0" 0
}
