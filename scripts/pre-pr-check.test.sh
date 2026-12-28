#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd "$script_dir/.." && pwd)"
check_script="$repo_root/scripts/pre-pr-check.sh"

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

assert_rejected() {
  local label="$1" mock_version="$2"
  local bin_dir="$tmp_dir/bin-$label"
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
  out="$(PATH="$bin_dir:$PATH" bash "$check_script" --check-env-only 2>&1)" || rc=$?
  if [[ "$rc" -ne 1 ]]; then
    echo "FAIL [$label]: expected exit 1, got $rc (output: $out)" >&2
    exit 1
  fi
  if [[ "$out" != *"$mock_version"* ]] || [[ "$out" != *".node-version"* ]]; then
    echo "FAIL [$label]: error message missing found version or .node-version hint: $out" >&2
    exit 1
  fi
}

assert_accepted() {
  local label="$1" mock_version="$2"
  local bin_dir="$tmp_dir/bin-$label"
  mkdir -p "$bin_dir"
  cat >"$bin_dir/node" <<EOF
#!/usr/bin/env bash
if [[ "\${1:-}" == "-p" ]]; then
  echo "$mock_version"
  exit 0
fi
exit 0
EOF
  chmod +x "$bin_dir/node"

  local out rc=0
  out="$(PATH="$bin_dir:$PATH" bash "$check_script" --check-env-only 2>&1)" || rc=$?
  if [[ "$rc" -ne 0 ]]; then
    echo "FAIL [$label]: expected exit 0 for Node $mock_version, got $rc (output: $out)" >&2
    exit 1
  fi
}

assert_rejected "node22" "22.22.1"
assert_rejected "node23" "23.11.0"
assert_accepted "node24" "24.24.0"
assert_accepted "node25" "25.0.0"

echo "pre-pr-check.test.sh: 4/4 passed"
