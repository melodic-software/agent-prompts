#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
readonly ROOT_MAX_LINES=150 ROOT_TARGET_LINES=120 SPOKE_MAX_LINES=500 TOC_REQUIRED_LINES=100 ADAPTER_TARGET_LINES=100 TOC_SCAN_LINES=40 TOC_MIN_LINKS=3

readonly DEFAULT_PROMPTS_DIR="prompts" ROOT_FILENAME="ROOT.md" CATALOG_FILENAME="README.md" VOCAB_DIRNAME="vocabulary" GUIDES_DIRNAME="guides"
readonly ADAPTERS_DIRNAME="adapters" ADAPTER_TEMPLATE_FILENAME="_template.md" STARTERS_DIRNAME="starters" SELF_CONTAINED_FILENAME="self-contained.md" STANDALONE_UNIVERSAL_FILENAME="standalone-universal.md"
readonly TASKS_DIRNAME="tasks" TASK_HARNESSES_DIRNAME="harnesses" TASK_PROMPT_FILENAME="prompt.md" TASK_VERBATIM_FILENAME="verbatim.md"
readonly PROMPTS_BASE_PLACEHOLDER='<PROMPTS_BASE_URL>'
readonly RAW_REPO_BASE_URL="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"
readonly SELF_CONTAINED_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'

readonly TOC_ANCHOR_MARKER='](#' ADAPTER_FORBIDDEN_LINK='](adapters/<slug>.md)'
# shellcheck disable=SC2016  # literal backticks match the documented generic adapter token
readonly ADAPTER_LOAD_TOKEN='`adapters/<slug>.md`'
readonly SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$' VOCAB_COMPOUND_RE='(^|-)and(-|$)|(^|-)or(-|$)' TASK_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly RAW_GITHUB_URL_RE='https://raw\.githubusercontent\.com/[^[:space:]`)"'\'']+'
readonly SHOUTING_RE='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS)\b' STANDALONE_URL_RE='https?://' STANDALONE_ORG_RE='\b(melodic-software|agent-prompts)\b'
readonly MODEL_TOKENS_RE='\b(opus|sonnet|haiku|fable|mythos|gpt([0-9.-][0-9a-z.-]*)?|o[134](-mini|-pro)?|flash-lite|llama[0-9.-]*|qwen[0-9.-]*|deepseek|mistral|claude-[0-9][0-9a-z.-]*|gemini-[0-9][0-9a-z.-]*|gemini-(flash|pro|ultra|exp)[0-9a-z.-]*)\b'
readonly HOST_PATH_RE='([/](home|Users)[/][A-Za-z0-9._-]+|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/])'

declare -rA VENDOR_GROUPS=(
  [antigravity]='antigravity|grill-me' ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt' [gemini]='gemini'
  [cursor]='cursor-ide' [opencode]='opencode'
  [windsurf]='windsurf' [copilot]='copilot'
  [grok]='grok|xai' ['host-config']='chezmoi'
)
declare -rA GOOGLE_ALLOWED_SLUGS=([antigravity]=1 [gemini]=1)
readonly CURSOR_CASE_RE='\bCursor\b' GOOGLE_ICASE_RE='\bgoogle\b'
readonly CURSOR_ICASE_RE='(\.cursor(/|rules)|\bcursorrules\b|\.mdc\b|\bcursor[[:space:]-]+(ide|editor|rules|skills|agent|composer)\b)'

declare -rA VALID_TASK_CATEGORIES=(['Code Quality']=1 ['Performance']=1 ['Testing']=1 ['UX & Copy']=1 ['Agent Ops']=1 ['Backlog']=1)
declare -rA VALID_TASK_SLOTS=(['Task']=1 ['Overrides / Standalone']=1)

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
ADAPTERS_DIR="" STARTERS_DIR="" TASKS_DIR="" GUIDES_DIR="" ROOT_FILE="" repo_root=""
ADAPTERS_EXPLICIT=0 STARTERS_EXPLICIT=0 TASKS_EXPLICIT=0 GUIDES_EXPLICIT=0 PROMPTS_SET=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
failures=0 pointers=0 unresolved=0 orphans=0 chains=0 adapters=0 starters=0 tasks=0 root_lines=0 target_resolved=0

declare -a PROMPTS_MD=() ADAPTER_MD=() STARTER_MD=() STARTER_FILES=() TASK_MD=() GUIDE_MD=()
declare -a TASK_PROMPT_MD=() TASK_VERBATIM_MD=() TASK_HARNESS_MD=() TASK_README_MD=() ALL_MD=()
declare -A MD_LINKS_CACHE=() BT_PATHS_CACHE=() TOC_COUNT_CACHE=()

usage() {
  cat <<USAGE
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--starters-dir <path>] [--tasks-dir <path>] [--guides-dir <path>] [--deny-file <path>]

Checks operating prompts (${DEFAULT_PROMPTS_DIR}/) and optional sibling ${ADAPTERS_DIRNAME}/, ${STARTERS_DIRNAME}/, ${TASKS_DIRNAME}/, ${GUIDES_DIRNAME}/:
  1. Markdown, backticked .md, and raw ${RAW_REPO_BASE_URL}/... pointers resolve (unresolved = 0).
  2. Core spokes link in 1 hop from ${ROOT_FILENAME} (orphans = 0, chains = 0); controlled 2-hop for ${VOCAB_DIRNAME}/${CATALOG_FILENAME} -> atomic ${VOCAB_DIRNAME}/<slug>.md + Presets.
  3. Adapters use registered slugs, chains = 0, catalog entry in ${ADAPTERS_DIRNAME}/${CATALOG_FILENAME}, and ${ADAPTER_LOAD_TOKEN} in ${ROOT_FILENAME}.
  4. Starters are cataloged in ${STARTERS_DIRNAME}/${CATALOG_FILENAME}, sync ${SELF_CONTAINED_FILENAME}, and keep ${STANDALONE_UNIVERSAL_FILENAME} leak-free.
  5. Task slices follow allowed files, catalog/Category/Slot sets, README<->${TASK_PROMPT_FILENAME} param parity, and ${TASK_HARNESSES_DIRNAME}/ isolation; ${GUIDES_DIRNAME}/ catalog stays linked and exempt from agent prose checks.
  6. ${ROOT_FILENAME} <= ${ROOT_MAX_LINES} lines (notice > ${ROOT_TARGET_LINES}); files <= ${SPOKE_MAX_LINES} lines (notice > ${ADAPTER_TARGET_LINES}); TOC required > ${TOC_REQUIRED_LINES} lines.
  7. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS) outside ${TASK_VERBATIM_FILENAME}.
  8. Core zero vendor/model/host-path leaks; overlays single-vendor; all files pass host-path and --deny-file screens.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

fail() {
  echo "FAIL: $*" >&2
  failures=$((failures + 1))
}

fail_orphan() {
  orphans=$((orphans + 1))
  fail "$@"
}

notice() { echo "NOTICE: $*" >&2; }

trim_ws_var() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  REPLY="${s%"${s##*[![:space:]]}"}"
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

preload_link_caches() {
  local -a scan_md=("${ALL_MD[@]}" "${GUIDE_MD[@]}")
  ((${#scan_md[@]} > 0)) || return 0
  local kind file ln target
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\034' read -r kind file ln target; do
    case "$kind" in
      M) MD_LINKS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      B) BT_PATHS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n' ;;
      T) TOC_COUNT_CACHE[$file]="$ln" ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk -v toc_max="$TOC_SCAN_LINES" -v toc_pat="$TOC_ANCHOR_MARKER" '
      {
        s = $0
        while (match(s, /\]\([^)#][^)]*\)/)) {
          t = substr(s, RSTART + 2, RLENGTH - 3)
          s = substr(s, RSTART + RLENGTH)
          sub(/#.*/, "", t)
          if (t !~ /^(http:\/\/|https:\/\/|mailto:)/ && t !~ /<.*>/ && t ~ /\.md$/) printf "M\034%s\034%d\034%s\n", FILENAME, FNR, t
        }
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
    chains=$((chains + 1))
    fail "${label} $f:$ln -> $target"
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
  local rel_target="$1" lookup base top check_path
  target_resolved=0
  if [[ "$rel_target" == *\<*\>* ]]; then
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
    *) base="$repo_root/$top" ;;
  esac

  if [[ "$lookup" == */* ]]; then check_path="$base/${lookup#*/}"; else check_path="$base"; fi

  if [[ "$rel_target" == *\<*\>* || ("$lookup" != */* && ("$top" == "$DEFAULT_PROMPTS_DIR" || "$top" == "$ADAPTERS_DIRNAME" || "$top" == "$STARTERS_DIRNAME" || "$top" == "$TASKS_DIRNAME" || "$top" == "$GUIDES_DIRNAME")) ]]; then
    [[ -d "$check_path" ]] && target_resolved=1
  else
    [[ -f "$check_path" || -d "$check_path" ]] && target_resolved=1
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
  local explicit="$1" current="$2" name="$3" label="$4" parent="$5" sibling
  if [[ "$explicit" -eq 1 ]]; then
    current="${current%/}"
    [[ -d "$current" ]] || usage_err "${label} directory not found: $current"
    printf '%s' "$current"
    return 0
  fi
  if [[ "$parent" == "." ]]; then sibling="$name"; else sibling="$parent/$name"; fi
  if [[ -d "$sibling" ]]; then printf '%s' "$sibling"; fi
}

resolve_directories() {
  local prompts_parent
  PROMPTS_DIR="${PROMPTS_DIR%/}"
  [[ -d "$PROMPTS_DIR" ]] || usage_err "prompts directory not found: $PROMPTS_DIR"
  ROOT_FILE="$PROMPTS_DIR/$ROOT_FILENAME"
  if [[ ! -f "$ROOT_FILE" ]]; then
    echo "check-prompts.sh: missing root prompt: $ROOT_FILE" >&2
    exit "$EXIT_FAIL"
  fi
  prompts_parent="$(dirname "$PROMPTS_DIR")"
  repo_root="$prompts_parent"
  ADAPTERS_DIR="$(resolve_sibling_dir "$ADAPTERS_EXPLICIT" "$ADAPTERS_DIR" "$ADAPTERS_DIRNAME" "adapters" "$prompts_parent")"
  STARTERS_DIR="$(resolve_sibling_dir "$STARTERS_EXPLICIT" "$STARTERS_DIR" "$STARTERS_DIRNAME" "starters" "$prompts_parent")"
  TASKS_DIR="$(resolve_sibling_dir "$TASKS_EXPLICIT" "$TASKS_DIR" "$TASKS_DIRNAME" "tasks" "$prompts_parent")"
  GUIDES_DIR="$(resolve_sibling_dir "$GUIDES_EXPLICIT" "$GUIDES_DIR" "$GUIDES_DIRNAME" "guides" "$prompts_parent")"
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
    return 0
  fi
  if [[ -f "$base_root/$target" || (-n "$allow_repo_root" && -f "$allow_repo_root/$target") ]]; then
    target_resolved=1
    return 0
  fi
  if [[ -n "$allow_repo_root" ]]; then resolve_repo_target "$target"; fi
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
    unresolved=$((unresolved + 1))
    fail "unresolved pointer $f:$ln -> $target"
  done <<<"$cache_str"
}

check_pointers_in_file() {
  local f="$1" base_root="$2" allow_repo_root="$3" dir parent_prefix=""
  # shellcheck disable=SC2034  # passed by name to scan_pointer_cache across both pointer types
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
  local f="$1" label="$2" hit ln url rel_target
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    ln="${hit%%:*}"
    url="${hit#*:}"
    url="${url%[.,;:]}"
    pointers=$((pointers + 1))
    if [[ "$url" != "$RAW_REPO_BASE_URL"/* ]]; then
      unresolved=$((unresolved + 1))
      fail "${label} raw URL outside $RAW_REPO_BASE_URL in $f:$ln -> $url"
      continue
    fi
    rel_target="${url#"$RAW_REPO_BASE_URL"/}"
    resolve_repo_target "$rel_target"
    if ((target_resolved == 0)); then
      unresolved=$((unresolved + 1))
      fail "broken ${label} raw URL in $f:$ln -> $url (missing $rel_target)"
    fi
  done < <(grep -n -oE "$RAW_GITHUB_URL_RE" "$f" 2>/dev/null || true)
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

validate_vocab_presets() {
  local vocab_readme="$1" vocab_dir="$2" ln slug saw_row=0
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\t' read -r ln slug; do
    [[ -z "${ln:-}" ]] && continue
    saw_row=1
    if [[ "$slug" == "__EMPTY__" ]]; then
      fail "preset row missing vocabulary slugs in $vocab_readme:$ln"
    elif [[ "$slug" == "README" || ! "${slug}.md" =~ $SLUG_MD_RE || ! -f "$vocab_dir/${slug}.md" ]]; then
      fail "unknown vocabulary preset slug '$slug' in $vocab_readme:$ln"
    fi
  done < <(
    LC_ALL=C awk '
      $0 == "## Presets" { in_sec = 1; next }
      in_sec && /^## / { exit }
      !in_sec || $0 !~ /^\|/ { next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep { next }
      {
        row = $0
        gsub(/\\\|/, "\034", row)
        n = split(row, cols, "|")
        c = (n >= 4) ? cols[4] : ""
        found = 0
        while (match(c, /`[^`]+`/)) {
          printf "%d\t%s\n", FNR, substr(c, RSTART + 1, RLENGTH - 2)
          c = substr(c, RSTART + RLENGTH)
          found = 1
        }
        if (!found) printf "%d\t__EMPTY__\n", FNR
      }
    ' "$vocab_readme"
  )
  if ((saw_row == 0)); then fail "missing or empty ## Presets table in $vocab_readme"; fi
}

validate_core_hub_and_spoke() {
  local f rel vocab_dir vocab_dir_norm vocab_readme ln target sub_rel vrel
  local -A root_targets=() vocab_targets=()
  collect_linked_targets "$ROOT_FILE" "$PROMPTS_DIR" root_targets
  vocab_dir="$PROMPTS_DIR/$VOCAB_DIRNAME"
  vocab_readme="$vocab_dir/$CATALOG_FILENAME"
  if [[ -d "$vocab_dir" ]]; then
    normalize_path_var "$vocab_dir"
    vocab_dir_norm="$REPLY"
    if [[ ! -f "$vocab_readme" ]]; then
      fail "missing vocabulary catalog: $vocab_readme"
    else
      normalize_path_var "$vocab_readme"
      if [[ -z "${root_targets[$REPLY]:-}" ]]; then fail_orphan "orphan spoke not linked directly from $ROOT_FILE: $vocab_readme"; fi
      if [[ -n "${MD_LINKS_CACHE[$vocab_readme]:-}" ]]; then
        while IFS=$'\t' read -r ln target; do
          [[ -z "${target:-}" ]] && continue
          normalize_path_var "$vocab_dir/$target"
          sub_rel=""
          if [[ -n "$REPLY" && "$REPLY" == "$vocab_dir_norm/"* ]]; then sub_rel="${REPLY#"$vocab_dir_norm"/}"; fi
          if [[ -z "$sub_rel" || "$sub_rel" == */* || "$sub_rel" == "$CATALOG_FILENAME" ]]; then
            chains=$((chains + 1))
            fail "vocabulary index link outside ${VOCAB_DIRNAME}/<slug>.md in $vocab_readme:$ln -> $target"
          elif [[ -f "$REPLY" ]]; then
            vocab_targets["$REPLY"]=1
          fi
        done <<<"${MD_LINKS_CACHE[$vocab_readme]}"
      fi
      validate_vocab_presets "$vocab_readme" "$vocab_dir"
    fi
  fi

  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == */* ]] || continue
    [[ "$rel" == "$VOCAB_DIRNAME/$CATALOG_FILENAME" ]] && continue
    if [[ "$rel" == "$VOCAB_DIRNAME/"* ]]; then
      vrel="${rel#"$VOCAB_DIRNAME"/}"
      if [[ "$vrel" == */* ]]; then
        fail "nested vocabulary path not permitted (expected ${VOCAB_DIRNAME}/<slug>.md): $f"
      else
        if [[ ! "$vrel" =~ $SLUG_MD_RE ]]; then
          fail "invalid vocabulary filename (expected lowercase hyphenated <slug>.md): $f"
        elif [[ "${vrel%.md}" =~ $VOCAB_COMPOUND_RE ]]; then
          fail "compound vocabulary filename not permitted (split single-concern domains without and/or): $f"
        fi
        normalize_path_var "$f"
        if [[ -f "$vocab_readme" && -z "${vocab_targets[$REPLY]:-}" ]]; then fail_orphan "orphan vocabulary slice not linked from $vocab_readme: $f"; fi
      fi
      reject_cross_file_links "$f" "spoke-to-spoke link in"
      continue
    fi
    normalize_path_var "$f"
    if [[ -z "${root_targets[$REPLY]:-}" ]]; then fail_orphan "orphan spoke not linked directly from $ROOT_FILE: $f"; fi
    reject_cross_file_links "$f" "spoke-to-spoke link in"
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
  if [[ -z "${VENDOR_GROUPS[$slug]:-}" || "$slug" == "host-config" ]]; then fail "unregistered ${kind} slug '$slug': $f"; fi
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

validate_starters() {
  [[ -n "$STARTERS_DIR" ]] || return 0
  local starters_readme f rel self_contained_file expected_tmp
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
  if [[ ! -f "$self_contained_file" ]]; then
    fail "missing self-contained starter: $self_contained_file"
  else
    expected_tmp="$(mktemp)"
    trap 'rm -f "${expected_tmp:-}"' EXIT
    expected_self_contained "$RAW_REPO_BASE_URL/$DEFAULT_PROMPTS_DIR" >"$expected_tmp"
    if ! cmp -s "$self_contained_file" "$expected_tmp"; then fail "$self_contained_file drifted from $ROOT_FILE (must match $ROOT_FILE with $PROMPTS_BASE_PLACEHOLDER substituted plus exact task footer)"; fi
    rm -f "$expected_tmp"
    trap - EXIT
  fi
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
    elif ((in_section == 1)) && [[ "$line" == "## "* ]]; then
      break
    fi
    if ((in_section == 1)); then
      if [[ "$line" =~ $_ptp_pat ]]; then
        name="${BASH_REMATCH[1]}"
        default="${BASH_REMATCH[2]}"
        ((_ptp_unescape == 1)) && default="${default//\\|/|}"
        _ptp_out["$name"]="$default"
      elif [[ "$line" =~ $_ptp_any_pat ]]; then
        fail "${_ptp_err} $_ptp_file (expected backticked name and default): $line"
      fi
    fi
  done <"$_ptp_file"
}

validate_task_parameter_parity() {
  local slice_readme="$1" prompt_file="$2" name
  local -A prompt_params=() readme_params=()
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local prompt_param_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`:[[:space:]]+`([^`]+)`'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local prompt_param_any_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local readme_param_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|[[:space:]]*`([^`]+)`[[:space:]]*\|'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local readme_param_any_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|'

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

verify_slice_member_linked() {
  local _vsm_doc="$1" _vsm_readme="$2" _vsm_label="$3" _vsm_map="$4"
  local -n _vsm_targets="$_vsm_map"
  [[ -f "$_vsm_readme" ]] || return 0
  normalize_path_var "$_vsm_doc"
  if [[ -z "${_vsm_targets[$REPLY]:-}" ]]; then fail_orphan "${_vsm_label} not linked in $_vsm_readme: $_vsm_doc"; fi
}

validate_tasks() {
  [[ -n "$TASKS_DIR" ]] || return 0
  local tasks_readme f rel slice_slug rest hslug
  tasks_readme="$TASKS_DIR/$CATALOG_FILENAME"
  local -A task_catalog_targets=()
  if [[ -f "$tasks_readme" ]]; then validate_task_catalog_metadata "$tasks_readme"; fi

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

  local -a task_slice_dirs=()
  mapfile -t task_slice_dirs < <(find "$TASKS_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
  local slice_dir slice_readme has_prompt prompt_file verbatim_file harnesses_dir hf
  for slice_dir in "${task_slice_dirs[@]}"; do
    slice_slug="${slice_dir#"$TASKS_DIR"/}"
    if [[ ! "$slice_slug" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $slice_dir"
      continue
    fi
    tasks=$((tasks + 1))
    slice_readme="$slice_dir/$CATALOG_FILENAME"
    # shellcheck disable=SC2034  # passed by name to collect_linked_targets and verify_slice_member_linked
    local -A slice_readme_targets=()
    if [[ ! -f "$slice_readme" ]]; then
      fail "task slice missing ${CATALOG_FILENAME}: $slice_dir"
    else
      TASK_README_MD+=("$slice_readme")
      normalize_path_var "$slice_readme"
      if [[ -f "$tasks_readme" && -z "${task_catalog_targets[$REPLY]:-}" ]]; then fail_orphan "task slice not cataloged in $tasks_readme: $slice_dir"; fi
      collect_linked_targets "$slice_readme" "$slice_dir" slice_readme_targets
      validate_raw_urls_in_file "$slice_readme" "task"
    fi

    has_prompt=0
    prompt_file="$slice_dir/$TASK_PROMPT_FILENAME"
    verbatim_file="$slice_dir/$TASK_VERBATIM_FILENAME"
    if [[ -f "$prompt_file" ]]; then
      has_prompt=1
      TASK_PROMPT_MD+=("$prompt_file")
      verify_slice_member_linked "$prompt_file" "$slice_readme" "task prompt" slice_readme_targets
      if [[ -f "$slice_readme" ]]; then validate_task_parameter_parity "$slice_readme" "$prompt_file"; fi
    fi
    if [[ -f "$verbatim_file" ]]; then
      has_prompt=1
      TASK_VERBATIM_MD+=("$verbatim_file")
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
        verify_slice_member_linked "$hf" "$slice_readme" "task harness overlay" slice_readme_targets
        reject_cross_file_links "$hf" "cross-file Markdown link in task harness overlay"
      done
    fi
    unset slice_readme_targets
  done
  if ((tasks > 0)) && [[ ! -f "$tasks_readme" ]]; then fail "missing tasks catalog: $tasks_readme"; fi
}

check_length_and_toc() {
  local f="$1" is_adapter="$2" lines="$3" toc_links
  if ((lines > SPOKE_MAX_LINES)); then fail "file exceeds ${SPOKE_MAX_LINES}-line cap: $f ($lines lines)"; fi
  if ((is_adapter == 1 && lines > ADAPTER_TARGET_LINES)); then notice "adapter exceeds ${ADAPTER_TARGET_LINES}-line lean target: $f ($lines lines)"; fi
  if ((lines > TOC_REQUIRED_LINES)); then
    toc_links="${TOC_COUNT_CACHE[$f]:-0}"
    if ((toc_links < TOC_MIN_LINKS)); then fail "file over ${TOC_REQUIRED_LINES} lines missing TOC (>=${TOC_MIN_LINKS} anchor links in first ${TOC_SCAN_LINES} lines): $f ($lines lines)"; fi
  fi
}

validate_line_caps_and_toc() {
  local f rel line_cnt wc_file
  local -A file_lines=() task_harness_set=() task_verbatim_set=()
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
  for f in "${TASK_HARNESS_MD[@]}"; do task_harness_set["$f"]=1; done
  for f in "${TASK_VERBATIM_MD[@]}"; do task_verbatim_set["$f"]=1; done
  for f in "${TASK_MD[@]}"; do
    [[ -n "${task_verbatim_set[$f]:-}" ]] && continue
    check_length_and_toc "$f" "${task_harness_set[$f]:-0}" "${file_lines[$f]:-0}"
  done
}

build_word_vendor_re() {
  local exclude="${1:-}" key
  local -a parts=()
  for key in "${!VENDOR_GROUPS[@]}"; do
    [[ "$key" == "$exclude" || "$key" == "cursor" ]] && continue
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
    [[ -z "$hit" ]] && continue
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
  # shellcheck disable=SC2034  # harness_groups and adapter_groups pass by name to check_grouped_vendor_leaks
  local -A verbatim_set=() harness_groups=() adapter_groups=()
  local -a non_verbatim_md=() adapter_templates=() model_check_files=()

  for f in "${TASK_VERBATIM_MD[@]}"; do verbatim_set["$f"]=1; done
  for f in "${ALL_MD[@]}"; do [[ -n "${verbatim_set[$f]:-}" ]] || non_verbatim_md+=("$f"); done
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
    case "$rel" in
      "$CATALOG_FILENAME") ;;
      "$ADAPTER_TEMPLATE_FILENAME")
        adapter_templates+=("$f")
        model_check_files+=("$f")
        ;;
      *.md)
        slug="${rel%.md}"
        adapter_groups["$slug"]="${adapter_groups[$slug]:+${adapter_groups[$slug]}$'\n'}$f"
        model_check_files+=("$f")
        ;;
      *) ;;
    esac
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
  validate_adapters
  validate_starters
  validate_tasks
  validate_guides
  validate_line_caps_and_toc
  validate_isolation
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
