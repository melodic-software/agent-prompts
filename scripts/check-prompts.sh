#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
# shellcheck source=lib/check-common.sh
source "$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")/lib/check-common.sh"

readonly ROOT_MAX_LINES=150 ROOT_TARGET_LINES=120 SPOKE_MAX_LINES=500 TOC_REQUIRED_LINES=100 ADAPTER_TARGET_LINES=100 TOC_SCAN_LINES=40 TOC_MIN_LINKS=3
readonly ROOT_MAX_BYTES=8000 SPOKE_MAX_BYTES=12000 STANDALONE_MAX_BYTES=4000 CARD_MAX_WORDS=95

readonly DEFAULT_PROMPTS_DIR="prompts" ROOT_FILENAME="ROOT.md" CATALOG_FILENAME="README.md" VOCAB_DIRNAME="vocabulary" CARDS_DIRNAME="cards" GUIDES_DIRNAME="guides"
readonly ADAPTERS_DIRNAME="adapters" ADAPTER_TEMPLATE_FILENAME="_template.md" STARTERS_DIRNAME="starters" SELF_CONTAINED_FILENAME="self-contained.md" STANDALONE_UNIVERSAL_FILENAME="standalone-universal.md"
readonly TASKS_DIRNAME="tasks" TASK_HARNESSES_DIRNAME="harnesses" TASK_PROMPT_FILENAME="prompt.md" TASK_VERBATIM_FILENAME="verbatim.md"
readonly PROMPTS_BASE_PLACEHOLDER='<PROMPTS_BASE_URL>'
readonly RAW_REPO_BASE_URL="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"
readonly SELF_CONTAINED_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'

readonly ASK_FIRST_HEADING='### Ask First' MERGE_GATE_CLAUSE='Do not merge, enable auto-merge, or join a merge queue until every required check and every review the repository runs has passed'
readonly END_TO_END_DEFAULT='- `DELIVERY_MODE`: `end-to-end`'

readonly TOC_ANCHOR_MARKER='](#' ADAPTER_FORBIDDEN_LINK='](adapters/<slug>.md)'
readonly ADAPTER_LOAD_TOKEN='`adapters/<slug>.md`'
readonly SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$' TASK_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly RAW_GITHUB_URL_RE='https://raw\.githubusercontent\.com/[^[:space:]`)"'\'']+'
readonly SHOUTING_RE='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS|REQUIRED|MANDATORY|STRICTLY|ESSENTIAL)\b' STANDALONE_URL_RE='https?://' STANDALONE_ORG_RE='\b(melodic-software|agent-prompts)\b'
readonly MODEL_TOKENS_RE='\b(opus|sonnet|haiku|fable|mythos|gpt([0-9.-][0-9a-z.-]*)?|o[134](-mini|-pro)?|flash-lite|llama[0-9.-]*|qwen[0-9.-]*|deepseek|mistral|claude-[0-9][0-9a-z.-]*|gemini-[0-9][0-9a-z.-]*|gemini-(flash|pro|ultra|exp)[0-9a-z.-]*)\b'
readonly HOST_PATH_RE='([/](home|Users)[/][A-Za-z0-9._-]+|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/])'

declare -rA VENDOR_GROUPS=(
  [antigravity]='antigravity|grill-me' ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt' [gemini]='gemini'
  [cursor]='grok|xai' [opencode]='opencode'
  [windsurf]='windsurf' [copilot]='copilot'
)
declare -rA GOOGLE_ALLOWED_SLUGS=([antigravity]=1 [gemini]=1)
readonly CURSOR_CASE_RE='\bCursor\b' GOOGLE_ICASE_RE='\bgoogle\b'
readonly CURSOR_ICASE_RE='(\.cursor(/|rules)|\bcursorrules\b|\.mdc\b|\bcursor[[:space:]-]+(ide|editor|rules|skills|agent|composer)\b)'

declare -rA VALID_TASK_CATEGORIES=(['Code Quality']=1 ['Performance']=1 ['Testing']=1 ['UX & Copy']=1 ['Agent Ops']=1 ['Backlog']=1)
declare -rA VALID_TASK_SLOTS=(['Task']=1 ['Overrides / Standalone']=1)
declare -rA VALID_CARD_STAGES=(['0 Discover']=1 ['1 Prototype']=1 ['2 Design']=1 ['3 Implement']=1 ['4 Verify']=1 ['5 Deliver']=1 ['Anytime']=1)

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
ADAPTERS_DIR="" STARTERS_DIR="" TASKS_DIR="" GUIDES_DIR="" ROOT_FILE="" repo_root=""
ADAPTERS_EXPLICIT=0 STARTERS_EXPLICIT=0 TASKS_EXPLICIT=0 GUIDES_EXPLICIT=0 PROMPTS_SET=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
pointers=0 unresolved=0 adapters=0 starters=0 tasks=0 root_lines=0 target_resolved=0 target_is_file=0

declare -a PROMPTS_MD=() ADAPTER_MD=() STARTER_MD=() STARTER_FILES=() TASK_MD=() GUIDE_MD=()
declare -a TASK_PROMPT_MD=() TASK_HARNESS_MD=() ALL_MD=()
declare -A MD_LINKS_CACHE=() BT_PATHS_CACHE=() TOC_COUNT_CACHE=() TASK_FILE_ROLE=()

usage() {
  cat <<USAGE
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--starters-dir <path>] [--tasks-dir <path>] [--guides-dir <path>] [--deny-file <path>]

Checks operating prompts (${DEFAULT_PROMPTS_DIR}/) and optional sibling ${ADAPTERS_DIRNAME}/, ${STARTERS_DIRNAME}/, ${TASKS_DIRNAME}/, ${GUIDES_DIRNAME}/:
  1. Markdown, backticked .md, and raw ${RAW_REPO_BASE_URL}/... pointers resolve (unresolved = 0).
  2. Core spokes link in 1 hop from ${ROOT_FILENAME} (orphans = 0, chains = 0); ${VOCAB_DIRNAME}/ permits at most 1 concise ${ROOT_FILENAME} pointer to ${VOCAB_DIRNAME}/${CATALOG_FILENAME} (never deeper ${VOCAB_DIRNAME}/ targets), with controlled 3-hop ${VOCAB_DIRNAME}/${CATALOG_FILENAME} -> ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} -> atomic ${VOCAB_DIRNAME}/<domain>/<slug>.md + Presets.
  3. Adapters use registered slugs, chains = 0, catalog entry in ${ADAPTERS_DIRNAME}/${CATALOG_FILENAME}, and ${ADAPTER_LOAD_TOKEN} in ${ROOT_FILENAME}.
  4. Starters are cataloged in ${STARTERS_DIRNAME}/${CATALOG_FILENAME}, sync ${SELF_CONTAINED_FILENAME}, and keep ${STANDALONE_UNIVERSAL_FILENAME} leak-free with every ${ROOT_FILENAME} Ask First stop.
  5. Task slices follow allowed files, catalog/Category/Slot sets, README<->${TASK_PROMPT_FILENAME} param parity, the merge gate on end-to-end defaults, and ${TASK_HARNESSES_DIRNAME}/ isolation; ${GUIDES_DIRNAME}/ catalog stays linked and exempt from agent prose checks.
  6. ${ROOT_FILENAME} <= ${ROOT_MAX_LINES} lines (notice > ${ROOT_TARGET_LINES}); files <= ${SPOKE_MAX_LINES} lines (notice > ${ADAPTER_TARGET_LINES}); TOC required > ${TOC_REQUIRED_LINES} lines; ${ROOT_FILENAME} <= ${ROOT_MAX_BYTES} bytes, ${STANDALONE_UNIVERSAL_FILENAME} <= ${STANDALONE_MAX_BYTES} bytes, and each reference or workflow <= ${SPOKE_MAX_BYTES} bytes.
  7. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS, REQUIRED, MANDATORY, STRICTLY, ESSENTIAL) outside ${TASK_VERBATIM_FILENAME}.
  8. Core zero vendor/model/host-path leaks; overlays single-vendor; all files pass host-path and --deny-file screens.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

fail_unresolved() {
  unresolved=$((unresolved + 1))
  fail "$@"
}

notice() { echo "NOTICE: $*" >&2; }

trim_ws_var() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  REPLY="${s%"${s##*[![:space:]]}"}"
}

preload_link_caches() {
  local -a scan_md=("${ALL_MD[@]}" "${GUIDE_MD[@]}")
  ((${#scan_md[@]} > 0)) || return 0
  local kind file ln target
  while IFS=$'\034' read -r kind file ln target; do
    case "$kind" in
      M) MD_LINKS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      B) BT_PATHS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      T) TOC_COUNT_CACHE[$file]="$ln" ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk -v toc_max="$TOC_SCAN_LINES" -v toc_pat="$TOC_ANCHOR_MARKER" "$AWK_NEXT_MD_TARGET"'
      {
        rest = $0
        while (next_md_target()) printf "M\034%s\034%d\034%s\n", FILENAME, FNR, md_target
        s = $0
        while (match(s, /`[^`[:space:]]+`/)) {
          t = substr(s, RSTART + 1, RLENGTH - 2)
          s = substr(s, RSTART + RLENGTH)
          sub(/#.*/, "", t)
          if (substr(t, 1, 1) != "/" && t !~ /<.*>/ && t !~ /[^A-Za-z0-9._+\/-]/ && index(t, "/") > 0 && t ~ /\.md$/) printf "B\034%s\034%d\034%s\n", FILENAME, FNR, t
        }
        if (FNR <= toc_max) {
          s = $0
          while ((idx = index(s, toc_pat)) > 0) { toc[FILENAME]++; s = substr(s, idx + length(toc_pat)) }
        }
      }
      END { for (f in toc) printf "T\034%s\034%d\034\n", f, toc[f] }
    ' "${scan_md[@]}"
  )
}

collect_linked_targets() {
  local _clt_src="$1" _clt_base="$2" _clt_map="$3" _clt_ln _clt_target
  local -n _clt_out="$_clt_map"
  [[ -n "${MD_LINKS_CACHE[$_clt_src]:-}" ]] || return 0
  while IFS=$'\t' read -r _clt_ln _clt_target; do
    [[ -z "${_clt_target:-}" ]] && continue
    normalize_path_var "$_clt_base/$_clt_target"
    if [[ -n "$REPLY" && -f "$REPLY" ]]; then _clt_out["$REPLY"]=1; fi
  done <<<"${MD_LINKS_CACHE[$_clt_src]}"
}

reject_cross_file_links() {
  local f="$1" label="$2" ln target
  [[ -n "${MD_LINKS_CACHE[$f]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    fail_chain "${label} $f:$ln -> $target"
  done <<<"${MD_LINKS_CACHE[$f]}"
}

collect_md_files() {
  local base_dir="$1" f rel
  find "$base_dir" -type f -name '*.md' | LC_ALL=C sort | while IFS= read -r f; do
    rel="${f#"$base_dir"/}"
    case "$rel" in
      node_modules/* | */node_modules/* | .git/* | */.git/* | vendor/* | */vendor/* | CHANGELOG.md | */CHANGELOG.md) continue ;;
      *) printf '%s\n' "$f" ;;
    esac
  done
}

resolve_repo_target() {
  local rel_target="$1" lookup base top check_path placeholder=0 known_top=1
  target_resolved=0
  target_is_file=0
  if [[ "$rel_target" == *\<*\>* ]]; then
    placeholder=1
    lookup="${rel_target%%<*}"
    lookup="${lookup%/}"
    [[ -n "$lookup" ]] || return 0
  else
    lookup="$rel_target"
  fi

  top="${lookup%%/*}"
  case "$top" in
    "$DEFAULT_PROMPTS_DIR") base="$PROMPTS_DIR" ;;
    "$ADAPTERS_DIRNAME") base="${ADAPTERS_DIR:-$repo_root/$ADAPTERS_DIRNAME}" ;;
    "$STARTERS_DIRNAME") base="${STARTERS_DIR:-$repo_root/$STARTERS_DIRNAME}" ;;
    "$TASKS_DIRNAME") base="${TASKS_DIR:-$repo_root/$TASKS_DIRNAME}" ;;
    "$GUIDES_DIRNAME") base="${GUIDES_DIR:-$repo_root/$GUIDES_DIRNAME}" ;;
    *)
      base="$repo_root/$top"
      known_top=0
      ;;
  esac

  if [[ "$lookup" == */* ]]; then check_path="$base/${lookup#*/}"; else check_path="$base"; fi

  if ((placeholder)) || { ((known_top)) && [[ "$lookup" != */* ]]; }; then
    [[ -d "$check_path" ]] && target_resolved=1
  elif [[ -f "$check_path" ]]; then
    target_resolved=1
    target_is_file=1
  elif [[ -d "$check_path" ]]; then
    target_resolved=1
  fi
  return 0
}

expected_self_contained() {
  local raw_prompts_url="$1" line
  while IFS= read -r line || [[ -n "$line" ]]; do
    printf '%s\n' "${line//"$PROMPTS_BASE_PLACEHOLDER"/"$raw_prompts_url"}"
  done <"$ROOT_FILE"
  printf '%s' "$SELF_CONTAINED_FOOTER"
}

usage_err() {
  echo "check-prompts.sh: $*" >&2
  exit "$EXIT_USAGE"
}

require_opt_arg() {
  (($2 < 2)) && usage_err "$1 requires a path"
  return 0
}

set_prompts_dir() {
  [[ "$PROMPTS_SET" -eq 1 ]] && usage_err "$2"
  PROMPTS_DIR="$1"
  PROMPTS_SET=1
}

set_sibling_opt() {
  require_opt_arg "$1" "$2"
  local -n _sso_dir="$3" _sso_exp="$4"
  _sso_dir="$5"
  _sso_exp=1
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -h | --help)
        usage
        exit "$EXIT_OK"
        ;;
      --prompts-dir)
        require_opt_arg "$1" "$#"
        set_prompts_dir "$2" "prompts directory specified more than once"
        shift 2
        ;;
      --adapters-dir)
        set_sibling_opt "$1" "$#" ADAPTERS_DIR ADAPTERS_EXPLICIT "${2:-}"
        shift 2
        ;;
      --starters-dir)
        set_sibling_opt "$1" "$#" STARTERS_DIR STARTERS_EXPLICIT "${2:-}"
        shift 2
        ;;
      --tasks-dir)
        set_sibling_opt "$1" "$#" TASKS_DIR TASKS_EXPLICIT "${2:-}"
        shift 2
        ;;
      --guides-dir)
        set_sibling_opt "$1" "$#" GUIDES_DIR GUIDES_EXPLICIT "${2:-}"
        shift 2
        ;;
      --deny-file)
        require_opt_arg "$1" "$#"
        DENY_FILE="$2"
        shift 2
        ;;
      --*) usage_err "unknown option: $1" ;;
      *)
        set_prompts_dir "$1" "unexpected positional argument: $1"
        shift
        ;;
    esac
  done
}

resolve_sibling_dir() {
  local explicit="$1" current="$2" name="$3" sibling
  if [[ "$explicit" -eq 1 ]]; then
    current="${current%/}"
    [[ -d "$current" ]] || usage_err "${name} directory not found: $current"
    printf '%s' "$current"
    return 0
  fi
  if [[ "$repo_root" == "." ]]; then sibling="$name"; else sibling="$repo_root/$name"; fi
  if [[ -d "$sibling" ]]; then printf '%s' "$sibling"; fi
}

resolve_directories() {
  PROMPTS_DIR="${PROMPTS_DIR%/}"
  [[ -d "$PROMPTS_DIR" ]] || usage_err "prompts directory not found: $PROMPTS_DIR"
  ROOT_FILE="$PROMPTS_DIR/$ROOT_FILENAME"
  [[ -f "$ROOT_FILE" ]] || {
    echo "check-prompts.sh: missing root prompt: $ROOT_FILE" >&2
    exit "$EXIT_FAIL"
  }
  repo_root="$(dirname "$PROMPTS_DIR")"
  ADAPTERS_DIR="$(resolve_sibling_dir "$ADAPTERS_EXPLICIT" "$ADAPTERS_DIR" "$ADAPTERS_DIRNAME")"
  STARTERS_DIR="$(resolve_sibling_dir "$STARTERS_EXPLICIT" "$STARTERS_DIR" "$STARTERS_DIRNAME")"
  TASKS_DIR="$(resolve_sibling_dir "$TASKS_EXPLICIT" "$TASKS_DIR" "$TASKS_DIRNAME")"
  GUIDES_DIR="$(resolve_sibling_dir "$GUIDES_EXPLICIT" "$GUIDES_DIR" "$GUIDES_DIRNAME")"
  if [[ -n "$DENY_FILE" && ! -f "$DENY_FILE" ]]; then usage_err "deny file not found: $DENY_FILE"; fi
}

collect_inventory() {
  mapfile -t PROMPTS_MD < <(collect_md_files "$PROMPTS_DIR")
  if [[ -n "$ADAPTERS_DIR" ]]; then mapfile -t ADAPTER_MD < <(collect_md_files "$ADAPTERS_DIR"); fi
  if [[ -n "$STARTERS_DIR" ]]; then mapfile -t STARTER_MD < <(collect_md_files "$STARTERS_DIR"); fi
  if [[ -n "$TASKS_DIR" ]]; then mapfile -t TASK_MD < <(collect_md_files "$TASKS_DIR"); fi
  if [[ -n "$GUIDES_DIR" ]]; then mapfile -t GUIDE_MD < <(collect_md_files "$GUIDES_DIR"); fi
  ALL_MD=("${PROMPTS_MD[@]}" "${ADAPTER_MD[@]}" "${STARTER_MD[@]}" "${TASK_MD[@]}")
}

validate_no_nested_siblings() {
  local sub
  for sub in "$ADAPTERS_DIRNAME" "$STARTERS_DIRNAME" "$TASKS_DIRNAME" "$GUIDES_DIRNAME"; do
    if [[ -d "$PROMPTS_DIR/$sub" ]]; then fail "legacy nested ${sub} directory not permitted inside $PROMPTS_DIR (move to sibling ${sub}/)"; fi
  done
}

parent_prefix_to_repo_root_var() {
  local dir="$1" base_root="$2" rest prefix="../"
  if [[ "$dir" != "$base_root" ]]; then
    prefix="../../"
    rest="${dir#"$base_root"/}"
    while [[ "$rest" == */* ]]; do
      prefix+="../"
      rest="${rest#*/}"
    done
  fi
  REPLY="$prefix"
}

check_allow_repo_root() {
  local target="$1" allow_repo_root="$2" parent_prefix="$3" repo_rel
  target_resolved=0
  [[ -n "$allow_repo_root" && "$target" == "$parent_prefix"* ]] || return 0
  repo_rel="${target#"$parent_prefix"}"
  [[ "$repo_rel" != ../* ]] || return 0
  resolve_repo_target "$repo_rel"
}

resolve_non_local_pointer() {
  local base_root="$1" allow_repo_root="$2" parent_prefix="$3" target="$4" is_bt="$5"
  target_resolved=0
  if ((is_bt == 0)) || [[ "$target" == ../* ]]; then
    check_allow_repo_root "$target" "$allow_repo_root" "$parent_prefix"
  elif [[ -f "$base_root/$target" || (-n "$allow_repo_root" && -f "$allow_repo_root/$target") ]]; then
    target_resolved=1
  elif [[ -n "$allow_repo_root" ]]; then
    resolve_repo_target "$target"
  fi
}

scan_pointer_cache() {
  local dir="$1" base_root="$2" allow_repo_root="$3" parent_prefix="$4" f="$5" cache_str="$6" is_bt="$7" _spc_seen="$8"
  local -n seen_ref="$_spc_seen"
  local ln target key
  [[ -n "$cache_str" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    key="${ln}:${target}"
    [[ -n "${seen_ref[$key]:-}" ]] && continue
    seen_ref["$key"]=1
    pointers=$((pointers + 1))
    [[ -f "$dir/$target" ]] && continue
    resolve_non_local_pointer "$base_root" "$allow_repo_root" "$parent_prefix" "$target" "$is_bt"
    ((target_resolved == 1)) && continue
    fail_unresolved "unresolved pointer $f:$ln -> $target"
  done <<<"$cache_str"
}

check_pointers_in_file() {
  local f="$1" base_root="$2" allow_repo_root="$3" dir parent_prefix=""
  # shellcheck disable=SC2034  # outside-limit: scan_pointer_cache reads it by name, which ShellCheck cannot follow: https://www.shellcheck.net/wiki/SC2034
  local -A seen=()
  if [[ "$f" == */* ]]; then dir="${f%/*}"; else dir="."; fi
  if [[ -n "$allow_repo_root" ]]; then
    parent_prefix_to_repo_root_var "$dir" "$base_root"
    parent_prefix="$REPLY"
  fi
  scan_pointer_cache "$dir" "$base_root" "$allow_repo_root" "$parent_prefix" "$f" "${MD_LINKS_CACHE[$f]:-}" 0 seen
  scan_pointer_cache "$dir" "$base_root" "$allow_repo_root" "$parent_prefix" "$f" "${BT_PATHS_CACHE[$f]:-}" 1 seen
}

validate_raw_urls_in_file() {
  local f="$1" label="$2" line ln=0 raw_match url rel_target rest prefix
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    rest="$line"
    while [[ "$rest" =~ $RAW_GITHUB_URL_RE ]]; do
      raw_match="${BASH_REMATCH[0]}"
      prefix="${rest%%"$raw_match"*}"
      rest="${rest#*"$raw_match"}"
      url="${raw_match%[.,;:]}"
      pointers=$((pointers + 1))
      if [[ "$url" != "$RAW_REPO_BASE_URL"/* ]]; then
        fail_unresolved "${label} raw URL outside $RAW_REPO_BASE_URL in $f:$ln -> $url"
        continue
      fi
      rel_target="${url#"$RAW_REPO_BASE_URL"/}"
      resolve_repo_target "$rel_target"
      if ((target_resolved == 0)); then
        fail_unresolved "broken ${label} raw URL in $f:$ln -> $url (missing $rel_target)"
      elif ((target_is_file == 0)) && [[ "$prefix" != *'`' || "$rest" != '`'* ]]; then
        fail "bare non-file ${label} raw URL (wrap in backticks to avoid 404 links) in $f:$ln -> $url"
      fi
    done
  done <"$f"
}

validate_pointers() {
  local f adapters_parent rel
  for f in "${PROMPTS_MD[@]}"; do check_pointers_in_file "$f" "$PROMPTS_DIR" ""; done
  if [[ -n "$ADAPTERS_DIR" ]]; then
    if [[ "$ADAPTERS_DIR" == */* ]]; then adapters_parent="${ADAPTERS_DIR%/*}"; else adapters_parent="."; fi
    for f in "${ADAPTER_MD[@]}"; do check_pointers_in_file "$f" "$ADAPTERS_DIR" "$adapters_parent"; done
  fi
  for f in "${STARTER_MD[@]}"; do
    rel="${f#"$STARTERS_DIR"/}"
    [[ "$rel" == "$SELF_CONTAINED_FILENAME" ]] && continue
    check_pointers_in_file "$f" "$STARTERS_DIR" "$repo_root"
  done
  for f in "${TASK_MD[@]}"; do
    [[ "${f##*/}" == "$TASK_VERBATIM_FILENAME" ]] && continue
    check_pointers_in_file "$f" "$TASKS_DIR" "$repo_root"
  done
  for f in "${GUIDE_MD[@]}"; do check_pointers_in_file "$f" "$GUIDES_DIR" "$repo_root"; done
}

run_vocabulary_validator() {
  local vocab_validator="$SCRIPT_DIR/check-vocabulary.sh" out rc=0 v_orphans=0 v_chains=0 v_failures=0 tok
  local -a toks=()
  if [[ ! -x "$vocab_validator" ]]; then
    fail "missing executable vocabulary validator: $vocab_validator"
    return 0
  fi
  out="$("$vocab_validator" --prompts-dir "$PROMPTS_DIR")" || rc=$?
  IFS=$'\t' read -ra toks <<<"$out"
  for tok in "${toks[@]}"; do
    case "$tok" in
      orphans=*) v_orphans="${tok#orphans=}" ;;
      chains=*) v_chains="${tok#chains=}" ;;
      failures=*) v_failures="${tok#failures=}" ;;
      *) ;;
    esac
  done
  orphans=$((orphans + v_orphans))
  chains=$((chains + v_chains))
  if ((v_failures > 0)); then failures=$((failures + v_failures)); elif ((rc != 0)); then failures=$((failures + 1)); fi
}

validate_root_vocabulary_links() {
  local ln target vocab_root vocab_readme vocab_readme_links=0
  normalize_path_var "$PROMPTS_DIR/$VOCAB_DIRNAME"
  vocab_root="$REPLY"
  vocab_readme="$vocab_root/$CATALOG_FILENAME"
  [[ -n "${MD_LINKS_CACHE[$ROOT_FILE]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    normalize_path_var "$PROMPTS_DIR/$target"
    [[ "$REPLY" == "$vocab_root/"* ]] || continue
    if [[ "$REPLY" == "$vocab_readme" ]]; then
      vocab_readme_links=$((vocab_readme_links + 1))
      if ((vocab_readme_links > 1)); then
        fail "$ROOT_FILE:$ln links ${VOCAB_DIRNAME}/${CATALOG_FILENAME} more than once (at most 1 concise Read When row permitted)"
      fi
    else
      fail_chain "$ROOT_FILE:$ln may only link ${VOCAB_DIRNAME}/${CATALOG_FILENAME} (not deeper vocabulary targets): $target"
    fi
  done <<<"${MD_LINKS_CACHE[$ROOT_FILE]}"
}

validate_core_hub_and_spoke() {
  local f rel
  local -A root_targets=()
  collect_linked_targets "$ROOT_FILE" "$PROMPTS_DIR" root_targets
  validate_root_vocabulary_links
  if [[ -d "$PROMPTS_DIR/$VOCAB_DIRNAME" ]]; then run_vocabulary_validator; fi
  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == */* ]] || continue
    [[ "$rel" == "$VOCAB_DIRNAME/"* || "$rel" == "$CARDS_DIRNAME/"* ]] && continue
    normalize_path_var "$f"
    if [[ -z "${root_targets[$REPLY]:-}" ]]; then fail_orphan "orphan spoke not linked directly from $ROOT_FILE: $f"; fi
    reject_cross_file_links "$f" "spoke-to-spoke link in"
  done
}

validate_cards() {
  local cards_dir="$PROMPTS_DIR/$CARDS_DIRNAME"
  [[ -d "$cards_dir" ]] || return 0
  local cards_readme="$cards_dir/$CATALOG_FILENAME" f rel line ln=0 col_stage target words
  local -A card_catalog_targets=()
  local card_row_re='^\|[[:space:]]*`([^`]+)`[[:space:]]*\|[[:space:]]*\[[^]]+\]\(([^)]+\.md)\)[[:space:]]*\|'
  if [[ ! -f "$cards_readme" ]]; then
    fail "missing cards catalog: $cards_readme"
    return 0
  fi
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    [[ "$line" =~ $card_row_re ]] || continue
    col_stage="${BASH_REMATCH[1]}"
    target="${BASH_REMATCH[2]}"
    if [[ -z "${VALID_CARD_STAGES[$col_stage]:-}" ]]; then
      fail "invalid card stage '$col_stage' in $cards_readme:$ln"
    fi
    normalize_path_var "$cards_dir/$target"
    if [[ -n "$REPLY" && -f "$REPLY" ]]; then card_catalog_targets[$REPLY]=1; fi
  done <"$cards_readme"
  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == "$CARDS_DIRNAME/"* ]] || continue
    rel="${rel#"$CARDS_DIRNAME"/}"
    [[ "$rel" == "$CATALOG_FILENAME" ]] && continue
    if [[ "$rel" == */* || ! "$rel" =~ $SLUG_MD_RE ]]; then
      fail "invalid card path (expected ${CARDS_DIRNAME}/<slug>.md): $f"
      continue
    fi
    normalize_path_var "$f"
    if [[ -z "${card_catalog_targets[$REPLY]:-}" ]]; then
      fail_orphan "orphan card not cataloged in $cards_readme: $f"
    fi
    reject_cross_file_links "$f" "cross-file Markdown link in card"
    words="$(wc -w <"$f")"
    if ((words > CARD_MAX_WORDS)); then
      fail "card exceeds ${CARD_MAX_WORDS}-word concise cap: $f ($words words)"
    fi
    if grep -Fq '—' "$f"; then
      fail "em-dash not permitted in card payload: $f"
    fi
  done
}

validate_guides() {
  [[ -n "$GUIDES_DIR" ]] || return 0
  local guides_readme="$GUIDES_DIR/$CATALOG_FILENAME" f
  local -A guides_targets=()
  if [[ ! -f "$guides_readme" ]]; then
    fail "missing guides catalog: $guides_readme"
    return 0
  fi
  collect_linked_targets "$guides_readme" "$GUIDES_DIR" guides_targets
  for f in "${GUIDE_MD[@]}"; do
    [[ "${f#"$GUIDES_DIR"/}" == "$CATALOG_FILENAME" ]] && continue
    normalize_path_var "$f"
    if [[ -z "${guides_targets[$REPLY]:-}" ]]; then fail_orphan "orphan guide not linked in $guides_readme: $f"; fi
  done
}

check_registered_slug() {
  local kind="$1" slug="$2" f="$3"
  if [[ -z "${VENDOR_GROUPS[$slug]:-}" ]]; then fail "unregistered ${kind} slug '$slug': $f"; fi
}

validate_adapters() {
  local adapters_readme f rel slug
  if [[ -n "$ADAPTERS_DIR" ]]; then
    adapters_readme="$ADAPTERS_DIR/$CATALOG_FILENAME"
    local -A adapter_catalog_targets=()
    if [[ -f "$adapters_readme" ]]; then collect_linked_targets "$adapters_readme" "$ADAPTERS_DIR" adapter_catalog_targets; fi
    for f in "${ADAPTER_MD[@]}"; do
      rel="${f#"$ADAPTERS_DIR"/}"
      normalize_path_var "$f"
      case "$rel" in
        "$CATALOG_FILENAME") continue ;;
        "$ADAPTER_TEMPLATE_FILENAME") reject_cross_file_links "$f" "cross-file Markdown link in adapter template" ;;
        */*) fail "nested adapter path not permitted (expected ${ADAPTERS_DIRNAME}/<slug>.md): $f" ;;
        *)
          if [[ ! "$rel" =~ $SLUG_MD_RE ]]; then
            fail "invalid adapter filename (expected lowercase hyphenated <slug>.md): $f"
            continue
          fi
          slug="${rel%.md}"
          check_registered_slug "adapter harness" "$slug" "$f"
          adapters=$((adapters + 1))
          if [[ -f "$adapters_readme" && -z "${adapter_catalog_targets[$REPLY]:-}" ]]; then fail "adapter not cataloged in $adapters_readme: $f"; fi
          reject_cross_file_links "$f" "cross-file Markdown link in adapter"
          ;;
      esac
    done
    if ((adapters > 0)); then
      if [[ ! -f "$adapters_readme" ]]; then fail "missing adapter catalog: $adapters_readme"; fi
      if ! grep -Fq "$ADAPTER_LOAD_TOKEN" "$ROOT_FILE"; then fail "$ROOT_FILE missing generic adapter loading directive ($ADAPTER_LOAD_TOKEN)"; fi
    fi
  fi
  if grep -Fq "$ADAPTER_FORBIDDEN_LINK" "$ROOT_FILE"; then fail "$ROOT_FILE must use backticked $ADAPTER_LOAD_TOKEN instead of a Markdown link with <...>"; fi
}

validate_standalone_stops() {
  local standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME" stop
  local -a stops=()
  [[ -f "$standalone_file" ]] || return 0
  mapfile -t stops < <(HEADING="$ASK_FIRST_HEADING" awk '/^#/ { in_section = ($0 == ENVIRON["HEADING"]); next } in_section && /^- /' "$ROOT_FILE")
  if ((${#stops[@]} == 0)); then
    fail "$ROOT_FILE has no Ask First stops under '$ASK_FIRST_HEADING'"
    return 0
  fi
  for stop in "${stops[@]}"; do
    if ! grep -Fxq -e "$stop" "$standalone_file"; then fail "$standalone_file missing Ask First stop from $ROOT_FILE: $stop"; fi
  done
}

validate_starters() {
  [[ -n "$STARTERS_DIR" ]] || return 0
  local starters_readme f rel self_contained_file
  starters_readme="$STARTERS_DIR/$CATALOG_FILENAME"
  local -A starter_catalog_targets=()
  if [[ -f "$starters_readme" ]]; then collect_linked_targets "$starters_readme" "$STARTERS_DIR" starter_catalog_targets; fi
  local -a all_starter_files=()
  mapfile -t all_starter_files < <(find "$STARTERS_DIR" -type f | LC_ALL=C sort)
  for f in "${all_starter_files[@]}"; do
    rel="${f#"$STARTERS_DIR"/}"
    case "$rel" in
      "$CATALOG_FILENAME") continue ;;
      */*) fail "nested starter path not permitted (expected ${STARTERS_DIRNAME}/<slug>.md): $f" ;;
      *)
        if [[ ! "$rel" =~ $SLUG_MD_RE ]]; then
          fail "unexpected starter file (expected ${CATALOG_FILENAME} or lowercase hyphenated <slug>.md): $f"
          continue
        fi
        STARTER_FILES+=("$f")
        starters=$((starters + 1))
        normalize_path_var "$f"
        if [[ -f "$starters_readme" && -z "${starter_catalog_targets[$REPLY]:-}" ]]; then fail "starter not cataloged in $starters_readme: $f"; fi
        validate_raw_urls_in_file "$f" "starter"
        ;;
    esac
  done
  if ((starters > 0)) && [[ ! -f "$starters_readme" ]]; then fail "missing starters catalog: $starters_readme"; fi
  self_contained_file="$STARTERS_DIR/$SELF_CONTAINED_FILENAME"
  if [[ -f "$self_contained_file" ]]; then
    local expected_sc
    expected_sc="$(expected_self_contained "$RAW_REPO_BASE_URL/$DEFAULT_PROMPTS_DIR")"
    if ! cmp -s "$self_contained_file" <(printf '%s\n' "$expected_sc"); then
      fail "$self_contained_file drifted from $ROOT_FILE (must match $ROOT_FILE with $PROMPTS_BASE_PLACEHOLDER substituted plus exact task footer)"
    fi
  else
    fail "missing self-contained starter: $self_contained_file"
  fi
  validate_standalone_stops
}

validate_task_catalog_metadata() {
  local tasks_readme="$1" line ln=0 target rest col_cat col_slot
  local catalog_row_re='^\|[[:space:]]*\[[^]]+\]\(([^)]+/README\.md)\)[[:space:]]*\|'
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    [[ "$line" =~ $catalog_row_re ]] || continue
    target="${BASH_REMATCH[1]}"
    normalize_path_var "$TASKS_DIR/$target"
    if [[ -n "$REPLY" && -f "$REPLY" ]]; then task_catalog_targets[$REPLY]=1; fi
    rest="${line#|}"
    rest="${rest#*|}"
    trim_ws_var "${rest%%|*}"
    col_cat="$REPLY"
    rest="${rest#*|}"
    trim_ws_var "${rest%%|*}"
    col_slot="$REPLY"
    if [[ -z "${VALID_TASK_CATEGORIES[$col_cat]:-}" ]]; then fail "invalid task category '$col_cat' in $tasks_readme:$ln (allowed: Code Quality, Performance, Testing, UX & Copy, Agent Ops, Backlog)"; fi
    if [[ -z "${VALID_TASK_SLOTS[$col_slot]:-}" ]]; then fail "invalid task slot '$col_slot' in $tasks_readme:$ln (allowed: Task, Overrides / Standalone)"; fi
  done <"$tasks_readme"
}

parse_task_param_section() {
  local _ptp_file="$1" _ptp_pat="$2" _ptp_any_pat="$3" _ptp_err="$4" _ptp_unescape="$5" _ptp_map="$6"
  local -n _ptp_out="$_ptp_map"
  local line in_section=0 name default
  while IFS= read -r line || [[ -n "$line" ]]; do
    if [[ "$line" == "## Parameters" ]]; then
      in_section=1
      continue
    fi
    if ((in_section == 1)) && [[ "$line" == "## "* ]]; then break; fi
    ((in_section == 1)) || continue
    if [[ "$line" =~ $_ptp_pat ]]; then
      name="${BASH_REMATCH[1]}"
      default="${BASH_REMATCH[2]}"
      ((_ptp_unescape == 1)) && default="${default//\\|/|}"
      _ptp_out["$name"]="$default"
    elif [[ "$line" =~ $_ptp_any_pat ]]; then
      fail "${_ptp_err} $_ptp_file (expected backticked name and default): $line"
    fi
  done <"$_ptp_file"
}

validate_task_parameter_parity() {
  local slice_readme="$1" prompt_file="$2" name
  local -A prompt_params=() readme_params=()
  local prompt_param_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`:[[:space:]]+`([^`]+)`' prompt_param_any_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`'
  local readme_param_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|[[:space:]]*`([^`]+)`[[:space:]]*\|' readme_param_any_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|'
  parse_task_param_section "$prompt_file" "$prompt_param_re" "$prompt_param_any_re" "malformed parameter entry in" 0 prompt_params
  parse_task_param_section "$slice_readme" "$readme_param_re" "$readme_param_any_re" "malformed parameter table row in" 1 readme_params
  for name in "${!prompt_params[@]}"; do
    if [[ ! -v "readme_params[$name]" ]]; then
      fail "parameter $name in $prompt_file missing from $slice_readme"
    elif [[ "${readme_params[$name]}" != "${prompt_params[$name]}" ]]; then
      fail "parameter $name default drift between $prompt_file (${prompt_params[$name]}) and $slice_readme (${readme_params[$name]})"
    fi
  done
  for name in "${!readme_params[@]}"; do
    if [[ ! -v "prompt_params[$name]" ]]; then fail "parameter $name in $slice_readme missing from $prompt_file"; fi
  done
}

validate_merge_gate() {
  local prompt_file="$1"
  grep -Fq -e "$END_TO_END_DEFAULT" "$prompt_file" || return 0
  if ! grep -Fq -e "$MERGE_GATE_CLAUSE" "$prompt_file"; then fail "$prompt_file defaults to end-to-end without the merge gate: $MERGE_GATE_CLAUSE"; fi
}

verify_slice_member_linked() {
  local _vsm_doc="$1" _vsm_readme="$2" _vsm_label="$3" _vsm_map="$4"
  local -n _vsm_targets="$_vsm_map"
  [[ -f "$_vsm_readme" ]] || return 0
  normalize_path_var "$_vsm_doc"
  if [[ -z "${_vsm_targets[$REPLY]:-}" ]]; then fail_orphan "${_vsm_label} not linked in $_vsm_readme: $_vsm_doc"; fi
}

validate_task_file_layout() {
  local f rel slice_slug rest hslug
  local -a all_task_files=()
  mapfile -t all_task_files < <(find "$TASKS_DIR" -type f | LC_ALL=C sort)
  for f in "${all_task_files[@]}"; do
    rel="${f#"$TASKS_DIR"/}"
    [[ "$rel" == "$CATALOG_FILENAME" ]] && continue
    if [[ "$rel" != */* ]]; then
      fail "unexpected file in ${TASKS_DIRNAME}/ root (expected ${CATALOG_FILENAME} or <slug>/...): $f"
      continue
    fi
    slice_slug="${rel%%/*}"
    rest="${rel#*/}"
    if [[ ! "$slice_slug" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $TASKS_DIR/$slice_slug"
      continue
    fi
    case "$rest" in
      "$CATALOG_FILENAME" | "$TASK_PROMPT_FILENAME" | "$TASK_VERBATIM_FILENAME") ;;
      "$TASK_HARNESSES_DIRNAME"/*.md)
        hslug="${rest#"$TASK_HARNESSES_DIRNAME"/}"
        if [[ "$hslug" == */* || ! "$hslug" =~ $SLUG_MD_RE ]]; then
          fail "invalid task harness overlay filename (expected ${TASK_HARNESSES_DIRNAME}/<slug>.md): $f"
          continue
        fi
        check_registered_slug "task harness overlay" "${hslug%.md}" "$f"
        ;;
      *) fail "unexpected file path in task slice (allowed: README.md, ${TASK_PROMPT_FILENAME}, ${TASK_VERBATIM_FILENAME}, ${TASK_HARNESSES_DIRNAME}/<slug>.md): $f" ;;
    esac
  done
}

validate_task_slice() {
  local slice_dir="$1" tasks_readme="$2"
  local slice_readme has_prompt prompt_file verbatim_file harnesses_dir hf hslug
  tasks=$((tasks + 1))
  slice_readme="$slice_dir/$CATALOG_FILENAME"
  # shellcheck disable=SC2034  # outside-limit: verify_slice_member_linked reads it by name, which ShellCheck cannot follow: https://www.shellcheck.net/wiki/SC2034
  local -A slice_readme_targets=()
  if [[ -f "$slice_readme" ]]; then
    normalize_path_var "$slice_readme"
    if [[ -f "$tasks_readme" && -z "${task_catalog_targets[$REPLY]:-}" ]]; then fail_orphan "task slice not cataloged in $tasks_readme: $slice_dir"; fi
    collect_linked_targets "$slice_readme" "$slice_dir" slice_readme_targets
    validate_raw_urls_in_file "$slice_readme" "task"
  else
    fail "task slice missing ${CATALOG_FILENAME}: $slice_dir"
  fi
  has_prompt=0
  prompt_file="$slice_dir/$TASK_PROMPT_FILENAME"
  verbatim_file="$slice_dir/$TASK_VERBATIM_FILENAME"
  if [[ -f "$prompt_file" ]]; then
    has_prompt=1
    TASK_PROMPT_MD+=("$prompt_file")
    validate_merge_gate "$prompt_file"
    verify_slice_member_linked "$prompt_file" "$slice_readme" "task prompt" slice_readme_targets
    if [[ -f "$slice_readme" ]]; then validate_task_parameter_parity "$slice_readme" "$prompt_file"; fi
  fi
  if [[ -f "$verbatim_file" ]]; then
    has_prompt=1
    TASK_FILE_ROLE["$verbatim_file"]=verbatim
    verify_slice_member_linked "$verbatim_file" "$slice_readme" "task verbatim prompt" slice_readme_targets
  fi
  if ((has_prompt == 0)); then fail "task slice missing ${TASK_PROMPT_FILENAME} or ${TASK_VERBATIM_FILENAME}: $slice_dir"; fi
  harnesses_dir="$slice_dir/$TASK_HARNESSES_DIRNAME"
  if [[ -d "$harnesses_dir" ]]; then
    local -a slice_harness_files=()
    mapfile -t slice_harness_files < <(find "$harnesses_dir" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
    for hf in "${slice_harness_files[@]}"; do
      hslug="${hf##*/}"
      [[ "$hslug" =~ $SLUG_MD_RE ]] || continue
      TASK_HARNESS_MD+=("$hf")
      TASK_FILE_ROLE["$hf"]=harness
      verify_slice_member_linked "$hf" "$slice_readme" "task harness overlay" slice_readme_targets
      reject_cross_file_links "$hf" "cross-file Markdown link in task harness overlay"
    done
  fi
}

validate_tasks() {
  [[ -n "$TASKS_DIR" ]] || return 0
  local tasks_readme="$TASKS_DIR/$CATALOG_FILENAME" slice_dir
  local -A task_catalog_targets=()
  if [[ -f "$tasks_readme" ]]; then validate_task_catalog_metadata "$tasks_readme"; fi
  validate_task_file_layout
  local -a task_slice_dirs=()
  mapfile -t task_slice_dirs < <(find "$TASKS_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
  for slice_dir in "${task_slice_dirs[@]}"; do
    if [[ ! "${slice_dir#"$TASKS_DIR"/}" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $slice_dir"
      continue
    fi
    validate_task_slice "$slice_dir" "$tasks_readme"
  done
  if ((tasks > 0)) && [[ ! -f "$tasks_readme" ]]; then fail "missing tasks catalog: $tasks_readme"; fi
}

check_length_and_toc() {
  local f="$1" is_adapter="$2" lines="$3"
  if ((lines > SPOKE_MAX_LINES)); then fail "file exceeds ${SPOKE_MAX_LINES}-line cap: $f ($lines lines)"; fi
  if ((is_adapter == 1 && lines > ADAPTER_TARGET_LINES)); then notice "adapter exceeds ${ADAPTER_TARGET_LINES}-line lean target: $f ($lines lines)"; fi
  if ((lines > TOC_REQUIRED_LINES && ${TOC_COUNT_CACHE[$f]:-0} < TOC_MIN_LINKS)); then fail "file over ${TOC_REQUIRED_LINES} lines missing TOC (>=${TOC_MIN_LINKS} anchor links in first ${TOC_SCAN_LINES} lines): $f ($lines lines)"; fi
}

validate_byte_caps() {
  local f rel cap bytes standalone_file
  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    case "$rel" in
      "$ROOT_FILENAME") cap="$ROOT_MAX_BYTES" ;;
      "$VOCAB_DIRNAME"/*) continue ;;
      */*) cap="$SPOKE_MAX_BYTES" ;;
      *) continue ;;
    esac
    bytes="$(wc -c <"$f")"
    if ((bytes > cap)); then fail "$f exceeds ${cap}-byte cap ($bytes bytes)"; fi
  done
  if [[ -n "$STARTERS_DIR" && -f "$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME" ]]; then
    standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME"
    bytes="$(wc -c <"$standalone_file")"
    if ((bytes > STANDALONE_MAX_BYTES)); then fail "$standalone_file exceeds ${STANDALONE_MAX_BYTES}-byte cap ($bytes bytes)"; fi
  fi
}

validate_line_caps_and_toc() {
  local f rel line_cnt wc_file is_harness
  local -A file_lines=()
  if ((${#ALL_MD[@]} > 0)); then
    while read -r line_cnt wc_file; do
      [[ -n "${wc_file:-}" && "$wc_file" != "total" ]] || continue
      file_lines[$wc_file]="$line_cnt"
    done < <(wc -l -- "${ALL_MD[@]}")
  fi
  root_lines="${file_lines[$ROOT_FILE]:-0}"
  if ((root_lines > ROOT_MAX_LINES)); then
    fail "$ROOT_FILE exceeds hard ${ROOT_MAX_LINES}-line cap ($root_lines lines)"
  elif ((root_lines > ROOT_TARGET_LINES)); then
    notice "$ROOT_FILE exceeds ${ROOT_TARGET_LINES}-line target ($root_lines lines; hard cap ${ROOT_MAX_LINES})"
  fi
  for f in "${PROMPTS_MD[@]}"; do
    [[ "${f#"$PROMPTS_DIR"/}" == "$ROOT_FILENAME" ]] && continue
    check_length_and_toc "$f" 0 "${file_lines[$f]:-0}"
  done
  for f in "${ADAPTER_MD[@]}"; do
    rel="${f#"$ADAPTERS_DIR"/}"
    case "$rel" in
      "$CATALOG_FILENAME" | "$ADAPTER_TEMPLATE_FILENAME") check_length_and_toc "$f" 0 "${file_lines[$f]:-0}" ;;
      *) check_length_and_toc "$f" 1 "${file_lines[$f]:-0}" ;;
    esac
  done
  for f in "${STARTER_MD[@]}"; do check_length_and_toc "$f" 0 "${file_lines[$f]:-0}"; done
  for f in "${TASK_MD[@]}"; do
    is_harness=0
    case "${TASK_FILE_ROLE[$f]:-}" in
      verbatim) continue ;;
      harness) is_harness=1 ;;
      *) ;;
    esac
    check_length_and_toc "$f" "$is_harness" "${file_lines[$f]:-0}"
  done
}

build_word_vendor_re() {
  local exclude="${1:-}" key
  local -a parts=()
  for key in "${!VENDOR_GROUPS[@]}"; do
    [[ "$key" == "$exclude" ]] && continue
    parts+=("${VENDOR_GROUPS[$key]}")
  done
  local IFS='|'
  REPLY="\\b(${parts[*]})\\b"
}

batch_grep_fail() {
  local mode="$1" pattern="$2" msg_prefix="$3" hit
  shift 3
  (($# > 0)) || return 0
  local -a opts=(-n -H -E)
  [[ "$mode" == *i* ]] && opts+=(-i)
  while IFS= read -r hit; do
    fail "${msg_prefix} $hit"
  done < <(grep "${opts[@]}" -- "$pattern" "$@" 2>/dev/null || true)
}

check_vendor_leaks_files() {
  local exclude="$1" msg_prefix="$2" word_re
  shift 2
  (($# > 0)) || return 0
  build_word_vendor_re "$exclude"
  word_re="$REPLY"
  batch_grep_fail "i" "$word_re" "$msg_prefix" "$@"
  if [[ "$exclude" != "cursor" ]]; then
    batch_grep_fail "i" "$CURSOR_ICASE_RE" "$msg_prefix" "$@"
    batch_grep_fail "" "$CURSOR_CASE_RE" "$msg_prefix" "$@"
  fi
  if [[ -z "$exclude" || -z "${GOOGLE_ALLOWED_SLUGS[$exclude]:-}" ]]; then batch_grep_fail "i" "$GOOGLE_ICASE_RE" "$msg_prefix" "$@"; fi
}

check_grouped_vendor_leaks() {
  local msg_prefix="$1" _cgv_map="$2" slug
  local -n _cgv_groups="$_cgv_map"
  local -a group_files=()
  for slug in "${!_cgv_groups[@]}"; do
    mapfile -t group_files <<<"${_cgv_groups[$slug]}"
    check_vendor_leaks_files "$slug" "$msg_prefix" "${group_files[@]}"
  done
}

validate_isolation() {
  local f rel slug term standalone_file
  local -A harness_groups=() adapter_groups=()
  local -a non_verbatim_md=() adapter_templates=() model_check_files=()
  for f in "${ALL_MD[@]}"; do [[ "${TASK_FILE_ROLE[$f]:-}" == verbatim ]] || non_verbatim_md+=("$f"); done
  batch_grep_fail "" "$SHOUTING_RE" "all-caps shouting marker in" "${non_verbatim_md[@]}"
  local -a core_files=("${PROMPTS_MD[@]}" "${TASK_PROMPT_MD[@]}")
  check_vendor_leaks_files "" "vendor or tool reference in core file" "${core_files[@]}"
  model_check_files+=("${core_files[@]}")
  for f in "${TASK_HARNESS_MD[@]}"; do
    slug="${f##*/}"
    slug="${slug%.md}"
    harness_groups["$slug"]="${harness_groups[$slug]:+${harness_groups[$slug]}$'\n'}$f"
    model_check_files+=("$f")
  done
  check_grouped_vendor_leaks "cross-vendor reference in task harness overlay" harness_groups
  for f in "${ADAPTER_MD[@]}"; do
    rel="${f#"$ADAPTERS_DIR"/}"
    [[ "$rel" == "$CATALOG_FILENAME" ]] && continue
    model_check_files+=("$f")
    if [[ "$rel" == "$ADAPTER_TEMPLATE_FILENAME" ]]; then
      adapter_templates+=("$f")
    else
      slug="${rel%.md}"
      adapter_groups["$slug"]="${adapter_groups[$slug]:+${adapter_groups[$slug]}$'\n'}$f"
    fi
  done
  check_vendor_leaks_files "" "vendor or tool reference in" "${adapter_templates[@]}"
  check_grouped_vendor_leaks "cross-vendor reference in adapter" adapter_groups
  model_check_files+=("${STARTER_FILES[@]}")
  batch_grep_fail "i" "$MODEL_TOKENS_RE" "static model token in" "${model_check_files[@]}"
  if [[ -n "$STARTERS_DIR" && -f "$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME" ]]; then
    standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME"
    check_vendor_leaks_files "" "vendor or tool reference in standalone starter" "$standalone_file"
    batch_grep_fail "i" "$STANDALONE_URL_RE" "external URL in standalone starter" "$standalone_file"
    batch_grep_fail "i" "$STANDALONE_ORG_RE" "org or repository literal in standalone starter" "$standalone_file"
  fi
  local -a safety_files=("${ALL_MD[@]}" "${GUIDE_MD[@]}")
  batch_grep_fail "" "$HOST_PATH_RE" "host filesystem path in" "${safety_files[@]}"
  if [[ -n "$DENY_FILE" ]]; then
    while IFS= read -r term || [[ -n "$term" ]]; do
      term="${term%$'\r'}"
      [[ -z "$term" || "$term" == \#* ]] && continue
      batch_grep_fail "i" "$term" "deny-file pattern matched in" "${safety_files[@]}"
    done <"$DENY_FILE"
  fi
}

print_summary() {
  printf 'summary\tfiles=%s\tadapters=%s\tstarters=%s\ttasks=%s\tpointers=%s\tunresolved=%s\torphans=%s\tchains=%s\troot_lines=%s\tfailures=%s\n' \
    "${#ALL_MD[@]}" "$adapters" "$starters" "$tasks" "$pointers" "$unresolved" "$orphans" "$chains" "$root_lines" "$failures"
}

main() {
  parse_args "$@"
  resolve_directories
  collect_inventory
  preload_link_caches
  validate_no_nested_siblings
  validate_pointers
  validate_core_hub_and_spoke
  validate_cards
  validate_adapters
  validate_starters
  validate_tasks
  validate_guides
  validate_line_caps_and_toc
  validate_byte_caps
  validate_isolation
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
