# shellcheck shell=bash

copy_validator_without_preloader() {
  local dir="$1" src_bin="$2" src_scripts="$3" src_root="$4"
  mkdir -p "$dir/bin/lib"
  cp "$src_bin" "$dir/bin/check-prompts.sh"
  cp "$src_scripts/lib/"check-{common,starters,kernel,copies,isolation}.sh "$src_scripts/lib/awk-common.awk" "$dir/bin/lib/"
  cp "$src_root/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
}

# shellcheck disable=SC2154  # outside-limit: test harness globals (VALIDATOR, SCRIPT_DIR, REPO_ROOT, passed, failed) are initialized by scripts/check-prompts.test.sh: https://www.shellcheck.net/wiki/SC2154
test_preloader_fails_closed() {
  local dir out rc
  dir="$(run_case_dir preloader-missing-fails-closed)"
  copy_validator_without_preloader "$dir" "$VALIDATOR" "$SCRIPT_DIR" "$REPO_ROOT"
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
  copy_validator_without_preloader "$dir" "$VALIDATOR" "$SCRIPT_DIR" "$REPO_ROOT"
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

  dir="$(run_case_dir preloader-control-char-path-rejected)"
  local marker="$dir/injected-marker"
  printf '# Card\n\nSafe body.\n' >"$dir/prompts/references/bad"$'\034'"a[\$(touch injected-marker)]"$'\034'".md"
  rc=0
  out="$(cd "$dir" && "$VALIDATOR" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && [[ ! -e "$marker" ]] && grep -qE "control character in markdown path" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: control-character markdown path fails closed without command execution\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: control-character markdown path fails closed (got exit %s, marker=%s)\n%s\n' "$rc" "$([[ -e "$marker" ]] && echo yes || echo no)" "$out" >&2
  fi

  dir="$(run_case_dir preloader-symlinked-task-prompt-fails-closed)"
  printf "# Symlinked Prompt\n\n## Parameters\n\n- \`DELIVERY_MODE\`: \`end-to-end\`\n" >"$dir/outside-prompt.md"
  rm -f "$dir/tasks/sample-task/prompt.md"
  ln -s "$dir/outside-prompt.md" "$dir/tasks/sample-task/prompt.md"
  rc=0
  out="$("$VALIDATOR" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "task prompt was not preloaded" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: symlinked task prompt.md fails closed in validate_merge_gate\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: symlinked task prompt.md fails closed (got exit %s)\n%s\n' "$rc" "$out" >&2
  fi
}
