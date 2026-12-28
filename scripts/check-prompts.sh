#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
SCRIPT_DIR="$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")"
readonly SCRIPT_DIR
# shellcheck source=lib/check-common.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-common.sh"
# shellcheck source=lib/check-starters.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-starters.sh"
# shellcheck source=lib/check-kernel.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-kernel.sh"
# shellcheck source=lib/check-isolation.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-isolation.sh"

readonly ROOT_MAX_LINES=150 ROOT_TARGET_LINES=120 SPOKE_MAX_LINES=500 TOC_REQUIRED_LINES=100 TOC_REQUIRED_BYTES=4500 TOC_MIN_H2=3 ADAPTER_TARGET_LINES=100 TOC_SCAN_LINES=40 TOC_MIN_LINKS=3
readonly ROOT_MAX_BYTES=4500 SPOKE_MAX_BYTES=8000 STANDALONE_MAX_BYTES=3000 CARD_MAX_WORDS=95

readonly DEFAULT_PROMPTS_DIR="prompts" ROOT_FILENAME="ROOT.md" CATALOG_FILENAME="README.md" VOCAB_DIRNAME="vocabulary" CARDS_DIRNAME="cards" GUIDES_DIRNAME="guides"
readonly ADAPTERS_DIRNAME="adapters" ADAPTER_TEMPLATE_FILENAME="_template.md" STARTERS_DIRNAME="starters" SELF_CONTAINED_FILENAME="self-contained.md" STANDALONE_UNIVERSAL_FILENAME="standalone-universal.md"
readonly TASKS_DIRNAME="tasks" TASK_HARNESSES_DIRNAME="harnesses" TASK_PROMPT_FILENAME="prompt.md" TASK_VERBATIM_FILENAME="verbatim.md"
readonly DEFAULT_RAW_REPO_BASE_URL="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"

readonly MERGE_GATE_CLAUSE='Do not merge, enable auto-merge, or join a merge queue until every required check and every review the repository runs has passed'
readonly END_TO_END_DEFAULT="- \`DELIVERY_MODE\`: \`end-to-end\`"

readonly TOC_ANCHOR_MARKER='](#' ADAPTER_FORBIDDEN_LINK='](adapters/<slug>.md)'
readonly ADAPTER_LOAD_TOKEN="\`adapters/<slug>.md\`"
readonly SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$' TASK_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly RAW_GITHUB_URL_RE='https://raw\.githubusercontent\.com/[^[:space:]`)"'\'']+'
readonly README_PARAM_ROW_RE="^\\|[[:space:]]*\`([A-Z][A-Z0-9_]*)\`[[:space:]]*\\|"
readonly BACKTICK_SPOKE_CHAIN_RE='^(prompts/)?(references|workflows|cards|vocabulary)/[^[:space:]]+\.md$'

declare -rA VALID_TASK_CATEGORIES=(['Code Quality']=1 ['Performance']=1 ['Testing']=1 ['UX & Copy']=1 ['Agent Ops']=1 ['Backlog']=1)
declare -rA VALID_TASK_SLOTS=(['Task']=1 ['Overrides / Standalone']=1)
declare -A VALID_CARD_STAGES=()

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
ADAPTERS_DIR="" STARTERS_DIR="" TASKS_DIR="" GUIDES_DIR="" ROOT_FILE="" repo_root=""
ADAPTERS_EXPLICIT=0 STARTERS_EXPLICIT=0 TASKS_EXPLICIT=0 GUIDES_EXPLICIT=0 PROMPTS_SET=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
RAW_BASE_URL_OPT=""
RAW_REPO_BASE_URL="$DEFAULT_RAW_REPO_BASE_URL"
declare -a ALLOWED_RAW_BASE_URLS=("$DEFAULT_RAW_REPO_BASE_URL")
pointers=0 unresolved=0 adapters=0 starters=0 tasks=0 root_lines=0 target_resolved=0 target_is_file=0

declare -a PROMPTS_MD=() ADAPTER_MD=() STARTER_MD=() TASK_MD=() GUIDE_MD=()
declare -a TASK_PROMPT_MD=() TASK_HARNESS_MD=() ALL_MD=()
declare -A MD_LINKS_CACHE=() BT_PATHS_CACHE=() TOC_COUNT_CACHE=() H2_COUNT_CACHE=() TASK_FILE_ROLE=()
declare -A WORD_COUNT_CACHE=() EM_DASH_CACHE=() END_TO_END_CACHE=() MERGE_GATE_CACHE=() PRELOADED_FILES_CACHE=()
declare -A RAW_URL_LINES_CACHE=() PARAM_LINES_CACHE=()
declare -A FILE_LINES_CACHE=() FILE_BYTES_CACHE=() TASK_HARNESS_FILES_BY_SLICE=()

usage() {
  cat <<USAGE
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--starters-dir <path>] [--tasks-dir <path>] [--guides-dir <path>] [--deny-file <path>] [--raw-base-url <url>]

Checks operating prompts (${DEFAULT_PROMPTS_DIR}/) and optional sibling ${ADAPTERS_DIRNAME}/, ${STARTERS_DIRNAME}/, ${TASKS_DIRNAME}/, ${GUIDES_DIRNAME}/:
  1. Markdown, backticked .md, and raw <raw-base-url>/... pointers resolve (unresolved = 0; defaults via --raw-base-url, CHECK_PROMPTS_RAW_BASE_URL, git origin, GITHUB_REPOSITORY, or ${DEFAULT_RAW_REPO_BASE_URL}).
  2. Core spokes link in 1 hop from ${ROOT_FILENAME} (orphans = 0, chains = 0); ${VOCAB_DIRNAME}/ permits at most 1 concise ${ROOT_FILENAME} pointer to ${VOCAB_DIRNAME}/${CATALOG_FILENAME} (never deeper ${VOCAB_DIRNAME}/ targets), with controlled 3-hop ${VOCAB_DIRNAME}/${CATALOG_FILENAME} -> ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} -> atomic ${VOCAB_DIRNAME}/<domain>/<slug>.md + Presets.
  3. Adapters use registered slugs and link the official HTTPS documentation listed in ${ADAPTERS_DIRNAME}/${CATALOG_FILENAME} (${ADAPTER_DOCS_CHECK}). No chains. Keep ${ADAPTER_LOAD_TOKEN} in ${ROOT_FILENAME}.
  4. Starters are cataloged in ${STARTERS_DIRNAME}/${CATALOG_FILENAME}, sync ${SELF_CONTAINED_FILENAME}, and keep ${STANDALONE_UNIVERSAL_FILENAME} leak-free with exact ${ROOT_FILENAME} Core Invariants + Boundaries parity.
  5. Task slices follow allowed files, catalog/Category/Slot sets, catalog<->README<->${TASK_PROMPT_FILENAME} param parity, the merge gate on end-to-end defaults, and ${TASK_HARNESSES_DIRNAME}/ isolation; ${GUIDES_DIRNAME}/ catalog stays linked and exempt from agent prose checks.
  6. ${ROOT_FILENAME} <= ${ROOT_MAX_LINES} lines (notice > ${ROOT_TARGET_LINES}); files <= ${SPOKE_MAX_LINES} lines (adapters and task harness overlays: notice > ${ADAPTER_TARGET_LINES}); TOC required > ${TOC_REQUIRED_LINES} lines (or > ${TOC_REQUIRED_BYTES} bytes with >=${TOC_MIN_H2} H2 headings on refs/workflows); ${ROOT_FILENAME} <= ${ROOT_MAX_BYTES} bytes, ${STANDALONE_UNIVERSAL_FILENAME} <= ${STANDALONE_MAX_BYTES} bytes, each reference or workflow <= ${SPOKE_MAX_BYTES} bytes, and each card <= ${CARD_MAX_WORDS} words with no em dash.
  7. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS, REQUIRED, MANDATORY, STRICTLY, ESSENTIAL) outside ${TASK_VERBATIM_FILENAME}.
  8. Core zero vendor/model/host-path leaks; overlays single-vendor; all files pass host-path and --deny-file screens.
  9. Keep task references out of reusable prompts and starters (${TASK_PATH_CHECK}).
 10. Remove vague qualifiers and filler from prompts (${FILLER_CHECK}).
 11. Keep rules of ${DUPLICATE_RULE_MIN_WORDS}+ words in a single core file (${DUPLICATE_RULE_CHECK}).
 12. Validate kernel.json against its schema, budgets, pointers, and generated starter and card.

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
  local f bad_path=0
  for f in "${scan_md[@]}"; do
    if [[ "$f" =~ [[:cntrl:]] ]]; then
      fail "control character in markdown path: ${f//[[:cntrl:]]/?}"
      bad_path=1
    fi
  done
  ((bad_path == 0)) || return 0
  local awk_common="$SCRIPT_DIR/lib/awk-common.awk"
  if [[ ! -r "$awk_common" ]]; then
    fail "missing or unreadable shared awk helper: $awk_common"
    return 0
  fi
  local preloader="$SCRIPT_DIR/lib/preload-prompts.awk"
  if [[ ! -r "$preloader" ]]; then
    fail "missing or unreadable prompt preloader helper: $preloader"
    return 0
  fi
  local scan_out
  if ! scan_out="$(
    LC_ALL=C awk \
      -v toc_max="$TOC_SCAN_LINES" \
      -v toc_pat="$TOC_ANCHOR_MARKER" \
      -v emdash='—' \
      -v e2e="$END_TO_END_DEFAULT" \
      -v mg="$MERGE_GATE_CLAUSE" \
      -f "$awk_common" \
      -f "$preloader" "${scan_md[@]}"
  )"; then
    fail "prompt preloader failed ($preloader)"
    return 0
  fi
  for f in "${scan_md[@]}"; do
    PRELOADED_FILES_CACHE[$f]=1
  done
  [[ -n "$scan_out" ]] || return 0
  local kind file ln target
  while IFS=$'\034' read -r kind file ln target; do
    case "$kind" in
      M) MD_LINKS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      B) BT_PATHS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      T | H | W)
        if [[ ! "$ln" =~ ^[0-9]+$ ]]; then
          fail "invalid numeric count ($kind) from prompt preloader for $file"
          continue
        fi
        case "$kind" in
          T) TOC_COUNT_CACHE[$file]="$ln" ;;
          H) H2_COUNT_CACHE[$file]="$ln" ;;
          W) WORD_COUNT_CACHE[$file]="$ln" ;;
          *) ;;
        esac
        ;;
      E) EM_DASH_CACHE[$file]=1 ;;
      D) END_TO_END_CACHE[$file]=1 ;;
      G) MERGE_GATE_CACHE[$file]=1 ;;
      U) RAW_URL_LINES_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      P) PARAM_LINES_CACHE[$file]+="${target}"$'\n' ;;
      *) ;;
    esac
  done <<<"$scan_out"
}

preload_file_stats() {
  ((${#ALL_MD[@]} > 0)) || return 0
  local f bad_path=0
  for f in "${ALL_MD[@]}"; do
    if [[ "$f" =~ [[:cntrl:]] ]]; then
      bad_path=1
    fi
  done
  ((bad_path == 0)) || return 0
  local wc_out line_cnt byte_cnt wc_file
  if ! wc_out="$(wc -l -c -- "${ALL_MD[@]}")"; then
    fail "failed to collect markdown file line and byte counts"
    return 0
  fi
  [[ -n "$wc_out" ]] || return 0
  while read -r line_cnt byte_cnt wc_file; do
    [[ -n "${wc_file:-}" && "$wc_file" != "total" ]] || continue
    if [[ ! "$line_cnt" =~ ^[0-9]+$ || ! "$byte_cnt" =~ ^[0-9]+$ ]]; then
      fail "invalid numeric file stat from wc for $wc_file"
      continue
    fi
    FILE_LINES_CACHE[$wc_file]="$line_cnt"
    FILE_BYTES_CACHE[$wc_file]="$byte_cnt"
  done <<<"$wc_out"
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
  if [[ -n "${MD_LINKS_CACHE[$f]:-}" ]]; then
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      fail_chain "${label} $f:$ln -> $target (Fix: route both files directly from $ROOT_FILE Read When instead of chaining)"
    done <<<"${MD_LINKS_CACHE[$f]}"
  fi
}

reject_backtick_spoke_chains() {
  local f="$1" ln target
  [[ -n "${BT_PATHS_CACHE[$f]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    if [[ "$target" =~ $BACKTICK_SPOKE_CHAIN_RE ]]; then
      fail_chain "backticked spoke-to-spoke chain in $f:$ln -> $target (Fix: remove the cross-spoke path reference and route both spokes from $ROOT_FILE Read When)"
    fi
  done <<<"${BT_PATHS_CACHE[$f]}"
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
      --raw-base-url)
        require_opt_arg "$1" "$#"
        RAW_BASE_URL_OPT="$2"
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
  resolve_raw_base_url
  load_taxonomy_set "$PROMPTS_DIR" card_stages VALID_CARD_STAGES
}

resolve_raw_base_url() {
  local raw="" remote="" slug="" explicit=0
  if [[ -n "$RAW_BASE_URL_OPT" ]]; then
    raw="$RAW_BASE_URL_OPT"
    explicit=1
  elif [[ -n "${CHECK_PROMPTS_RAW_BASE_URL:-}" ]]; then
    raw="$CHECK_PROMPTS_RAW_BASE_URL"
    explicit=1
  else
    remote="$(git -C "$repo_root" remote get-url origin 2>/dev/null || true)"
    if [[ "$remote" =~ github\.com[:/]([^/]+/[^/[:space:]]+)$ ]]; then
      slug="${BASH_REMATCH[1]}"
      slug="${slug%.git}"
    elif [[ -n "${GITHUB_REPOSITORY:-}" && "$GITHUB_REPOSITORY" =~ ^[^/[:space:]]+/[^/[:space:]]+$ ]]; then
      slug="$GITHUB_REPOSITORY"
    fi
    if [[ -n "$slug" ]]; then
      raw="https://raw.githubusercontent.com/${slug}/main"
    else
      raw="$DEFAULT_RAW_REPO_BASE_URL"
    fi
  fi
  raw="${raw%/}"
  [[ "$raw" =~ ^https?://[^[:space:]]+$ ]] || usage_err "invalid raw base URL: $raw"
  RAW_REPO_BASE_URL="$raw"
  ALLOWED_RAW_BASE_URLS=("$RAW_REPO_BASE_URL")
  if ((explicit == 0)) && [[ "$RAW_REPO_BASE_URL" != "$DEFAULT_RAW_REPO_BASE_URL" ]]; then
    ALLOWED_RAW_BASE_URLS+=("$DEFAULT_RAW_REPO_BASE_URL")
  fi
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

validate_no_symlinks() {
  local link
  while IFS= read -r link; do
    [[ -n "$link" ]] || continue
    fail "symlink skips every content check: $link (Fix: commit the file itself)"
  done < <(find "$PROMPTS_DIR" ${ADAPTERS_DIR:+"$ADAPTERS_DIR"} ${STARTERS_DIR:+"$STARTERS_DIR"} ${TASKS_DIR:+"$TASKS_DIR"} ${GUIDES_DIR:+"$GUIDES_DIR"} -type l | LC_ALL=C sort)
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
  local f="$1" label="$2" line ln raw_match url rel_target rest prefix base matched_base
  [[ -n "${RAW_URL_LINES_CACHE[$f]:-}" ]] || return 0
  while IFS=$'\t' read -r ln line; do
    [[ -n "${line:-}" ]] || continue
    rest="$line"
    while [[ "$rest" =~ $RAW_GITHUB_URL_RE ]]; do
      raw_match="${BASH_REMATCH[0]}"
      prefix="${rest%%"$raw_match"*}"
      rest="${rest#*"$raw_match"}"
      url="${raw_match%[.,;:]}"
      pointers=$((pointers + 1))
      matched_base=""
      for base in "${ALLOWED_RAW_BASE_URLS[@]}"; do
        if [[ "$url" == "$base"/* ]]; then
          matched_base="$base"
          break
        fi
      done
      if [[ -z "$matched_base" ]]; then
        fail_unresolved "${label} raw URL outside $RAW_REPO_BASE_URL in $f:$ln -> $url"
        continue
      fi
      rel_target="${url#"$matched_base"/}"
      resolve_repo_target "$rel_target"
      if ((target_resolved == 0)); then
        fail_unresolved "broken ${label} raw URL in $f:$ln -> $url (missing $rel_target)"
      elif ((target_is_file == 0)) && [[ "$prefix" != *'`' || "$rest" != '`'* ]]; then
        fail "bare non-file ${label} raw URL (wrap in backticks to avoid 404 links) in $f:$ln -> $url"
      fi
    done
  done <<<"${RAW_URL_LINES_CACHE[$f]}"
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
    if [[ -z "${root_targets[$REPLY]:-}" ]]; then fail_orphan "orphan spoke not linked directly from $ROOT_FILE: $f (Fix: add a trigger-first Read When row in $ROOT_FILE linking $rel)"; fi
    reject_cross_file_links "$f" "spoke-to-spoke link in"
    reject_backtick_spoke_chains "$f"
  done
}

validate_cards() {
  local cards_dir="$PROMPTS_DIR/$CARDS_DIRNAME"
  [[ -d "$cards_dir" ]] || return 0
  local cards_readme="$cards_dir/$CATALOG_FILENAME" f rel line ln=0 col_stage target words
  local -A card_catalog_targets=()
  local text_cell_re="[^|]*[^|[:space:]][^|]*\\|"
  local card_row_re="^\\|[[:space:]]*\`([^\`]+)\`[[:space:]]*\\|[[:space:]]*\\[[^]]+\\]\\(([^)]+\\.md)\\)[[:space:]]*\\|${text_cell_re}${text_cell_re}[[:space:]]*\\[[^]]+\\]\\(\\.\\./(ROOT|references/[^)]+|workflows/[^)]+)\\.md\\)[[:space:]]*\\|"
  if [[ ! -f "$cards_readme" ]]; then
    fail "missing cards catalog: $cards_readme (Fix: create $cards_readme listing every card in $cards_dir)"
    return 0
  fi
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    [[ "$line" =~ $card_row_re ]] || continue
    col_stage="${BASH_REMATCH[1]}"
    target="${BASH_REMATCH[2]}"
    if [[ -z "${VALID_CARD_STAGES[$col_stage]:-}" ]]; then
      fail "invalid card stage '$col_stage' in $cards_readme:$ln (Fix: use a stage from prompts/taxonomy.json cardStages)"
    fi
    normalize_path_var "$cards_dir/$target"
    [[ -n "$REPLY" && -f "$REPLY" ]] || continue
    if [[ -n "${card_catalog_targets[$REPLY]:-}" ]]; then fail "duplicate card row for $target in $cards_readme:$ln"; fi
    card_catalog_targets[$REPLY]=1
  done <"$cards_readme"
  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == "$CARDS_DIRNAME/"* ]] || continue
    rel="${rel#"$CARDS_DIRNAME"/}"
    [[ "$rel" == "$CATALOG_FILENAME" ]] && continue
    if [[ "$rel" == */* || ! "$rel" =~ $SLUG_MD_RE ]]; then
      fail "invalid card path (expected ${CARDS_DIRNAME}/<slug>.md): $f (Fix: move/rename to ${CARDS_DIRNAME}/<lowercase-slug>.md)"
      continue
    fi
    normalize_path_var "$f"
    if [[ -z "${card_catalog_targets[$REPLY]:-}" ]]; then
      fail_orphan "orphan card not cataloged in $cards_readme: $f (Fix: add a row for $rel with a stage, title, trigger, and Deep Owner link to ${ROOT_FILENAME}, references/, or workflows/)"
    fi
    reject_cross_file_links "$f" "cross-file Markdown link in card"
    words="${WORD_COUNT_CACHE[$f]:-0}"
    if ((words == 0)); then fail "empty card: $f"; fi
    if ((words > CARD_MAX_WORDS)); then
      fail "card exceeds ${CARD_MAX_WORDS}-word concise cap: $f ($words words; Fix: trim payload to <=${CARD_MAX_WORDS} words and keep detail in its Deep Owner)"
    fi
    if [[ -n "${EM_DASH_CACHE[$f]:-}" ]]; then
      fail "em-dash not permitted in card payload: $f (Fix: replace '—' with ':', ';', or ', ')"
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
  if [[ -z "${VENDOR_GROUPS[$slug]:-}" ]]; then fail "unregistered ${kind} slug '$slug': $f (Fix: rename to a registered slug in VENDOR_GROUPS or register the harness)"; fi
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
          check_adapter_docs "$f" "$adapters_readme"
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

validate_task_catalog_metadata() {
  local tasks_readme="$1" line ln=0 target rest col_cat col_slot
  local catalog_row_re='^\|[[:space:]]*\[[^]]+\]\(([^)]+/README\.md)\)[[:space:]]*\|'
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    [[ "$line" =~ $catalog_row_re ]] || continue
    target="${BASH_REMATCH[1]}"
    normalize_path_var "$TASKS_DIR/$target"
    target="$REPLY"
    if [[ -n "$target" && -f "$target" ]]; then task_catalog_targets[$target]=1; fi
    rest="${line#|}"
    rest="${rest#*|}"
    trim_ws_var "${rest%%|*}"
    col_cat="$REPLY"
    rest="${rest#*|}"
    trim_ws_var "${rest%%|*}"
    col_slot="$REPLY"
    if [[ -z "${VALID_TASK_CATEGORIES[$col_cat]:-}" ]]; then fail "invalid task category '$col_cat' in $tasks_readme:$ln (allowed: Code Quality, Performance, Testing, UX & Copy, Agent Ops, Backlog)"; fi
    if [[ -z "${VALID_TASK_SLOTS[$col_slot]:-}" ]]; then fail "invalid task slot '$col_slot' in $tasks_readme:$ln (allowed: Task, Overrides / Standalone)"; fi
    rest="${rest#*|*|}"
    trim_ws_var "${rest%%|*}"
    if [[ -n "$target" ]]; then task_catalog_params[$target]="$REPLY"; fi
  done <"$tasks_readme"
}

parse_task_param_section() {
  local _ptp_file="$1" _ptp_pat="$2" _ptp_any_pat="$3" _ptp_err="$4" _ptp_unescape="$5" _ptp_map="$6"
  local -n _ptp_out="$_ptp_map"
  local line name default
  [[ -n "${PARAM_LINES_CACHE[$_ptp_file]:-}" ]] || return 0
  while IFS= read -r line; do
    if [[ "$line" =~ $_ptp_pat ]]; then
      name="${BASH_REMATCH[1]}"
      default="${BASH_REMATCH[2]}"
      ((_ptp_unescape == 1)) && default="${default//\\|/|}"
      _ptp_out["$name"]="$default"
    elif [[ "$line" =~ $_ptp_any_pat ]]; then
      fail "${_ptp_err} $_ptp_file (expected backticked name and default): $line"
    fi
  done <<<"${PARAM_LINES_CACHE[$_ptp_file]}"
}

validate_task_parameter_parity() {
  local slice_readme="$1" prompt_file="$2" name
  local -A prompt_params=() readme_params=()
  local prompt_param_re="^-[[:space:]]+\`([A-Z][A-Z0-9_]*)\`:[[:space:]]+\`([^\`]+)\`" prompt_param_any_re="^-[[:space:]]+\`([A-Z][A-Z0-9_]*)\`"
  local readme_param_re="^\\|[[:space:]]*\`([A-Z][A-Z0-9_]*)\`[[:space:]]*\\|[[:space:]]*\`([^\`]+)\`[[:space:]]*\\|"
  parse_task_param_section "$prompt_file" "$prompt_param_re" "$prompt_param_any_re" "malformed parameter entry in" 0 prompt_params
  parse_task_param_section "$slice_readme" "$readme_param_re" "$README_PARAM_ROW_RE" "malformed parameter table row in" 1 readme_params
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

validate_task_catalog_params() {
  local slice_readme="$1" listed="$2" line expected=""
  while IFS= read -r line; do
    if [[ "$line" =~ $README_PARAM_ROW_RE ]]; then expected+="${expected:+, }\`${BASH_REMATCH[1]}\`"; fi
  done <<<"${PARAM_LINES_CACHE[$slice_readme]:-}"
  [[ "$listed" == *\`* ]] || listed=""
  if [[ "$listed" != "$expected" ]]; then fail "task catalog Key Parameters (${listed:-none}) differ from $slice_readme (${expected:-none})"; fi
}

validate_merge_gate() {
  local prompt_file="$1"
  if [[ -z "${PRELOADED_FILES_CACHE[$prompt_file]:-}" ]]; then
    fail "task prompt was not preloaded (refusing symlink or unindexed prompt): $prompt_file"
    return 0
  fi
  [[ -n "${END_TO_END_CACHE[$prompt_file]:-}" ]] || return 0
  if [[ -z "${MERGE_GATE_CACHE[$prompt_file]:-}" ]]; then fail "$prompt_file defaults to end-to-end without the merge gate: $MERGE_GATE_CLAUSE"; fi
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
        TASK_HARNESS_FILES_BY_SLICE["$slice_slug"]+="${f}"$'\n'
        ;;
      *) fail "unexpected file path in task slice (allowed: README.md, ${TASK_PROMPT_FILENAME}, ${TASK_VERBATIM_FILENAME}, ${TASK_HARNESSES_DIRNAME}/<slug>.md): $f" ;;
    esac
  done
}

validate_task_slice() {
  local slice_dir="$1" tasks_readme="$2"
  local slice_readme has_prompt prompt_file verbatim_file hf hslug
  tasks=$((tasks + 1))
  slice_readme="$slice_dir/$CATALOG_FILENAME"
  # shellcheck disable=SC2034  # outside-limit: verify_slice_member_linked reads it by name, which ShellCheck cannot follow: https://www.shellcheck.net/wiki/SC2034
  local -A slice_readme_targets=()
  if [[ -f "$slice_readme" ]]; then
    normalize_path_var "$slice_readme"
    if [[ -f "$tasks_readme" && -z "${task_catalog_targets[$REPLY]:-}" ]]; then fail_orphan "task slice not cataloged in $tasks_readme: $slice_dir"; fi
    if [[ -v "task_catalog_params[$REPLY]" ]]; then validate_task_catalog_params "$slice_readme" "${task_catalog_params[$REPLY]}"; fi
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
  local slice_slug="${slice_dir#"$TASKS_DIR"/}"
  if [[ -n "${TASK_HARNESS_FILES_BY_SLICE[$slice_slug]:-}" ]]; then
    while IFS= read -r hf; do
      [[ -z "$hf" ]] && continue
      hslug="${hf##*/}"
      [[ "$hslug" =~ $SLUG_MD_RE ]] || continue
      TASK_HARNESS_MD+=("$hf")
      TASK_FILE_ROLE["$hf"]=harness
      verify_slice_member_linked "$hf" "$slice_readme" "task harness overlay" slice_readme_targets
      reject_cross_file_links "$hf" "cross-file Markdown link in task harness overlay"
    done <<<"${TASK_HARNESS_FILES_BY_SLICE[$slice_slug]}"
  fi
}

validate_tasks() {
  [[ -n "$TASKS_DIR" ]] || return 0
  local tasks_readme="$TASKS_DIR/$CATALOG_FILENAME" slice_dir
  local -A task_catalog_targets=() task_catalog_params=()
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
  if ((lines > SPOKE_MAX_LINES)); then fail "file exceeds ${SPOKE_MAX_LINES}-line cap: $f ($lines lines; Fix: split or delete prose already enforced by tooling)"; fi
  if ((is_adapter == 1 && lines > ADAPTER_TARGET_LINES)); then notice "adapter exceeds ${ADAPTER_TARGET_LINES}-line lean target: $f ($lines lines)"; fi
  if ((lines > TOC_REQUIRED_LINES && ${TOC_COUNT_CACHE[$f]:-0} < TOC_MIN_LINKS)); then fail "file over ${TOC_REQUIRED_LINES} lines missing TOC (>=${TOC_MIN_LINKS} anchor links in first ${TOC_SCAN_LINES} lines): $f ($lines lines; Fix: add a top-level ## Contents TOC with >=${TOC_MIN_LINKS} #anchor links)"; fi
}

validate_byte_caps() {
  local f rel cap bytes standalone_file is_ref_or_workflow
  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    is_ref_or_workflow=0
    case "$rel" in
      "$ROOT_FILENAME") cap="$ROOT_MAX_BYTES" ;;
      "$VOCAB_DIRNAME"/*) continue ;;
      references/*.md | workflows/*.md)
        cap="$SPOKE_MAX_BYTES"
        is_ref_or_workflow=1
        ;;
      */*) cap="$SPOKE_MAX_BYTES" ;;
      *) continue ;;
    esac
    bytes="${FILE_BYTES_CACHE[$f]:-0}"
    if ((bytes > cap)); then fail "$f exceeds ${cap}-byte cap ($bytes bytes; Fix: move detail to an on-demand spoke or delete restating/enforced prose)"; fi
    if ((is_ref_or_workflow == 1 && bytes > TOC_REQUIRED_BYTES && ${H2_COUNT_CACHE[$f]:-0} >= TOC_MIN_H2 && ${TOC_COUNT_CACHE[$f]:-0} < TOC_MIN_LINKS)); then
      fail "spoke over ${TOC_REQUIRED_BYTES} bytes with >=${TOC_MIN_H2} H2 headings missing TOC (>=${TOC_MIN_LINKS} anchor links in first ${TOC_SCAN_LINES} lines): $f ($bytes bytes; Fix: add a top-level ## Contents TOC with >=${TOC_MIN_LINKS} #anchor links)"
    fi
  done
  if [[ -n "$STARTERS_DIR" && -f "$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME" ]]; then
    standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME"
    bytes="${FILE_BYTES_CACHE[$standalone_file]:-0}"
    if ((bytes > STANDALONE_MAX_BYTES)); then fail "$standalone_file exceeds ${STANDALONE_MAX_BYTES}-byte cap ($bytes bytes; Fix: trim $ROOT_FILE Core Invariants/Boundaries and re-sync $standalone_file)"; fi
  fi
}

validate_line_caps_and_toc() {
  local f rel is_harness
  root_lines="${FILE_LINES_CACHE[$ROOT_FILE]:-0}"
  if ((root_lines > ROOT_MAX_LINES)); then
    fail "$ROOT_FILE exceeds hard ${ROOT_MAX_LINES}-line cap ($root_lines lines; Fix: move non-universal guidance into an on-demand spoke under prompts/references/ or prompts/workflows/)"
  elif ((root_lines > ROOT_TARGET_LINES)); then
    notice "$ROOT_FILE exceeds ${ROOT_TARGET_LINES}-line target ($root_lines lines; hard cap ${ROOT_MAX_LINES})"
  fi
  for f in "${PROMPTS_MD[@]}"; do
    [[ "${f#"$PROMPTS_DIR"/}" == "$ROOT_FILENAME" ]] && continue
    check_length_and_toc "$f" 0 "${FILE_LINES_CACHE[$f]:-0}"
  done
  for f in "${ADAPTER_MD[@]}"; do
    rel="${f#"$ADAPTERS_DIR"/}"
    case "$rel" in
      "$CATALOG_FILENAME" | "$ADAPTER_TEMPLATE_FILENAME") check_length_and_toc "$f" 0 "${FILE_LINES_CACHE[$f]:-0}" ;;
      *) check_length_and_toc "$f" 1 "${FILE_LINES_CACHE[$f]:-0}" ;;
    esac
  done
  for f in "${STARTER_MD[@]}"; do check_length_and_toc "$f" 0 "${FILE_LINES_CACHE[$f]:-0}"; done
  for f in "${TASK_MD[@]}"; do
    is_harness=0
    case "${TASK_FILE_ROLE[$f]:-}" in
      verbatim) continue ;;
      harness) is_harness=1 ;;
      *) ;;
    esac
    check_length_and_toc "$f" "$is_harness" "${FILE_LINES_CACHE[$f]:-0}"
  done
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
  preload_file_stats
  validate_no_nested_siblings
  validate_no_symlinks
  validate_pointers
  validate_core_hub_and_spoke
  validate_cards
  validate_adapters
  validate_starters "$STARTERS_DIR" "$ROOT_FILE" "$CATALOG_FILENAME" "$STARTERS_DIRNAME" "$SLUG_MD_RE" "$SELF_CONTAINED_FILENAME" "$STANDALONE_UNIVERSAL_FILENAME" "$DEFAULT_PROMPTS_DIR" "${ALLOWED_RAW_BASE_URLS[@]}"
  validate_tasks
  validate_guides
  validate_line_caps_and_toc
  validate_byte_caps
  validate_kernel "$PROMPTS_DIR" "$STARTERS_DIR" "$SCRIPT_DIR/../tools/render-kernel.mjs"
  validate_isolation "${KERNEL_FILES[@]}"
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
