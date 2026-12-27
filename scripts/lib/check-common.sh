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
  local raw="$1"
  if [[ "$raw" != *..* && "$raw" != *//* && "$raw" != */./* && "$raw" != ./* && "$raw" != */. && "$raw" != "." ]]; then
    REPLY="${raw%/}"
    [[ -z "$REPLY" && "$raw" == /* ]] && REPLY="/"
    return 0
  fi
  local seg prefix=""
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
        unset 'out[${#out[@]}-1]'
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

resolve_taxonomy_file() {
  local prompts_dir="${1:-}" common_dir
  if [[ -n "$prompts_dir" && -f "$prompts_dir/taxonomy.json" ]]; then
    REPLY="$prompts_dir/taxonomy.json"
    return 0
  fi
  common_dir="$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")"
  REPLY="$common_dir/../../prompts/taxonomy.json"
}

load_taxonomy_lines() {
  local taxonomy_file="$1" key="$2"
  [[ -f "$taxonomy_file" ]] || {
    echo "check-common.sh: missing taxonomy file: $taxonomy_file" >&2
    return 1
  }
  if command -v jq >/dev/null 2>&1; then
    case "$key" in
      card_stages) jq -r '.cardStages.lifecycle[], .cardStages.anytime' "$taxonomy_file" ;;
      vocab_families) jq -r '.vocabFamilies[].label' "$taxonomy_file" ;;
      vocab_scopes) jq -r '.vocabScopes[]' "$taxonomy_file" ;;
      *)
        echo "check-common.sh: unknown taxonomy key: $key" >&2
        return 1
        ;;
    esac
  elif command -v node >/dev/null 2>&1; then
    node -e '
      const fs = require("node:fs");
      const t = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const k = process.argv[2];
      const items = k === "card_stages"
        ? [...t.cardStages.lifecycle, t.cardStages.anytime]
        : k === "vocab_families"
          ? t.vocabFamilies.map((f) => f.label)
          : k === "vocab_scopes"
            ? t.vocabScopes
            : null;
      if (!items) process.exit(1);
      for (const v of items) console.log(v);
    ' "$taxonomy_file" "$key"
  elif command -v python3 >/dev/null 2>&1; then
    python3 -c '
import json, sys
with open(sys.argv[1], encoding="utf-8") as fh:
    t = json.load(fh)
k = sys.argv[2]
if k == "card_stages":
    items = [*t["cardStages"]["lifecycle"], t["cardStages"]["anytime"]]
elif k == "vocab_families":
    items = [f["label"] for f in t["vocabFamilies"]]
elif k == "vocab_scopes":
    items = t["vocabScopes"]
else:
    sys.exit(1)
for v in items:
    print(v)
' "$taxonomy_file" "$key"
  else
    echo "check-common.sh: jq, node, or python3 is required to read $taxonomy_file" >&2
    return 1
  fi
}

load_taxonomy_set() {
  local _lts_prompts_dir="$1" _lts_key="$2" _lts_map="$3" _lts_display_var="${4:-}"
  local -n _lts_out="$_lts_map"
  local _lts_file _lts_val _lts_display=""
  resolve_taxonomy_file "$_lts_prompts_dir"
  _lts_file="$REPLY"
  while IFS= read -r _lts_val; do
    [[ -n "$_lts_val" ]] || continue
    _lts_out["$_lts_val"]=1
    _lts_display="${_lts_display:+${_lts_display}, }${_lts_val}"
  done < <(load_taxonomy_lines "$_lts_file" "$_lts_key")
  if [[ -n "$_lts_display_var" ]]; then
    local -n _lts_disp="$_lts_display_var"
    _lts_disp="$_lts_display"
  fi
}
