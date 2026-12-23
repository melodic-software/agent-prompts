# shellcheck shell=bash

failures=0 orphans=0 chains=0

fail() {
  echo "FAIL: $*" >&2
  failures=$((failures + 1))
}

fail_orphan() {
  orphans=$((orphans + 1))
  fail "$@"
}

fail_chain() {
  chains=$((chains + 1))
  fail "$@"
}

normalize_path_var() {
  local raw="$1" seg prefix=""
  [[ "$raw" == /* ]] && prefix="/"
  local -a segs=() out=()
  local IFS=/
  read -ra segs <<<"$raw"
  for seg in "${segs[@]}"; do
    case "$seg" in
      '' | '.') continue ;;
      '..')
        ((${#out[@]})) || {
          REPLY=""
          return 0
        }
        out=("${out[@]:0:${#out[@]}-1}")
        ;;
      *) out+=("$seg") ;;
    esac
  done
  REPLY="${prefix}${out[*]}"
}

# shellcheck disable=SC2034  # outside-limit: only the scripts that source this file read it, which ShellCheck cannot see: https://www.shellcheck.net/wiki/SC2034
readonly AWK_NEXT_MD_TARGET='
  function next_md_target() {
    while (match(rest, /\]\([^)#][^)]*\)/)) {
      md_target = substr(rest, RSTART + 2, RLENGTH - 3); rest = substr(rest, RSTART + RLENGTH); sub(/#.*/, "", md_target)
      if (md_target !~ /^(http:\/\/|https:\/\/|mailto:)/ && md_target !~ /<.*>/ && md_target ~ /\.md$/) return 1
    }
    return 0
  }
'
