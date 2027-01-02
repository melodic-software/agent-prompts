#!/usr/bin/env bash

: "${VALIDATOR:?set VALIDATOR before sourcing check-test-lib.sh}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT
readonly FIXTURE_TEMPLATE="$TMP_ROOT/.fixture-template"

passed=0
failed=0

assert_pass() {
  local name="$1"
  shift
  local out rc=0
  out="$("${VALIDATOR_LINK:-$VALIDATOR}" "$@" 2>&1)" || rc=$?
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

assert_listing_failure_stops() {
  local name="$1" failing_command="$2" bin_dir real_find
  shift 2
  bin_dir="$TMP_ROOT/.failing-find"
  real_find="$(command -v find)"
  mkdir -p "$bin_dir"
  cat >"$bin_dir/find" <<'EOF'
#!/usr/bin/env bash
if [[ "find $*" == "$FAILING_COMMAND" ]]; then exit 1; fi
exec "$REAL_FIND" "$@"
EOF
  chmod +x "$bin_dir/find"
  PATH="$bin_dir:$PATH" REAL_FIND="$real_find" FAILING_COMMAND="$failing_command" \
    assert_fail_match "$name" "^FAIL: cannot list paths \(exit status 1\): ${failing_command//\*/\\*} \| sort$" "$@"
}

run_case_dir() {
  local case_name="$1"
  local dir="$TMP_ROOT/$case_name"
  if [[ -e "$dir" ]]; then
    printf 'test case name used twice: %s\n' "$case_name" >&2
    return 1
  fi
  cp -R "$FIXTURE_TEMPLATE" "$dir"
  printf '%s' "$dir"
}

replace_literal_in_file() {
  local file="$1" old="$2" new="$3" tmp="$1.tmp"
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
  NEEDLE="$needle" ADDITION="$addition" awk '
    BEGIN { needle = ENVIRON["NEEDLE"]; addition = ENVIRON["ADDITION"] }
    { print; if (index($0, needle) > 0) print addition }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

finish_tests() {
  printf 'test-summary\tpassed=%s\tfailed=%s\n' "$passed" "$failed"
  if ((failed == 0)); then
    exit 0
  fi
  exit 1
}
