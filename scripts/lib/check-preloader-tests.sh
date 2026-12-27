# shellcheck shell=bash

# shellcheck disable=SC2154  # outside-limit: test harness globals (VALIDATOR, SCRIPT_DIR, REPO_ROOT, passed, failed) are initialized by scripts/check-prompts.test.sh: https://www.shellcheck.net/wiki/SC2154
test_preloader_fails_closed() {
  local dir out rc
  dir="$(run_case_dir preloader-missing-fails-closed)"
  mkdir -p "$dir/bin/lib"
  cp "$VALIDATOR" "$dir/bin/check-prompts.sh"
  cp "$SCRIPT_DIR/lib/check-common.sh" "$dir/bin/lib/check-common.sh"
  cp "$SCRIPT_DIR/lib/check-starters.sh" "$dir/bin/lib/check-starters.sh"
  cp "$SCRIPT_DIR/lib/check-isolation.sh" "$dir/bin/lib/check-isolation.sh"
  cp "$SCRIPT_DIR/lib/md-links.awk" "$dir/bin/lib/md-links.awk"
  cp "$REPO_ROOT/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
  rc=0
  out="$("$dir/bin/check-prompts.sh" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "missing or unreadable prompt preloader helper" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: missing preload-prompts.awk fails closed\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: missing preload-prompts.awk fails closed (got exit %s)\n%s\n' "$rc" "$out" >&2
  fi

  dir="$(run_case_dir preloader-broken-awk-fails-closed)"
  mkdir -p "$dir/bin/lib"
  cp "$VALIDATOR" "$dir/bin/check-prompts.sh"
  cp "$SCRIPT_DIR/lib/check-common.sh" "$dir/bin/lib/check-common.sh"
  cp "$SCRIPT_DIR/lib/check-starters.sh" "$dir/bin/lib/check-starters.sh"
  cp "$SCRIPT_DIR/lib/check-isolation.sh" "$dir/bin/lib/check-isolation.sh"
  cp "$SCRIPT_DIR/lib/md-links.awk" "$dir/bin/lib/md-links.awk"
  cp "$REPO_ROOT/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
  printf '{ invalid ( awk syntax\n' >"$dir/bin/lib/preload-prompts.awk"
  rc=0
  out="$("$dir/bin/check-prompts.sh" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "prompt preloader failed" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: broken preload-prompts.awk fails closed\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: broken preload-prompts.awk fails closed (got exit %s)\n%s\n' "$rc" "$out" >&2
  fi
}
