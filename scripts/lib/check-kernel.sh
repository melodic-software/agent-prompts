# shellcheck shell=bash

declare -a KERNEL_FILES=()

validate_kernel() {
  local prompts="$1" starters="$2" renderer="$3"
  local kernel="$prompts/kernel.json" schema="$prompts/kernel.schema.json"
  [[ -e "$kernel" || -e "$schema" ]] || return 0
  if [[ ! -f "$kernel" ]]; then
    fail "missing $kernel (Fix: restore the kernel alongside its schema)"
    return 0
  fi
  KERNEL_FILES+=("$kernel")
  if [[ ! -f "$schema" ]]; then
    fail "missing $schema (Fix: restore the schema alongside its kernel)"
    return 0
  fi
  local -a args=(--check --prompts-dir "$prompts")
  if [[ -n "$starters" ]]; then args+=(--starters-dir "$starters"); fi
  if ! node "$renderer" "${args[@]}"; then
    fail "kernel validation failed for $kernel (Fix: resolve the renderer errors above)"
  fi
}
