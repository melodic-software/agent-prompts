# shellcheck shell=bash

validate_copies() {
  local renderer="$1" prompts="$2" starters="$3" tasks_dir="$4" base
  shift 4
  local -a args=(--check --prompts-dir "$prompts" --starters-dir "$starters" --tasks-dir "$tasks_dir")
  for base in "$@"; do args+=(--raw-base-url "$base"); done
  if ! node "$renderer" "${args[@]}"; then
    fail "generated copies are out of date (Fix: resolve the renderer errors above)"
  fi
}
