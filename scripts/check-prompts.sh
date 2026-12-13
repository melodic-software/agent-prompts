#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0
readonly EXIT_FAIL=1
readonly EXIT_USAGE=2

readonly ROOT_MAX_LINES=150
readonly ROOT_TARGET_LINES=120
readonly SPOKE_MAX_LINES=500
readonly TOC_REQUIRED_LINES=100
readonly ADAPTER_TARGET_LINES=100
readonly TOC_SCAN_LINES=40
readonly TOC_MIN_LINKS=3

readonly DEFAULT_PROMPTS_DIR="prompts"
readonly ROOT_FILENAME="ROOT.md"
readonly ADAPTERS_DIRNAME="adapters"
readonly ADAPTERS_CATALOG_FILENAME="README.md"
readonly ADAPTER_TEMPLATE_FILENAME="_template.md"
readonly STARTERS_DIRNAME="starters"
readonly STARTERS_CATALOG_FILENAME="README.md"
readonly SELF_CONTAINED_FILENAME="self-contained.md"
readonly STANDALONE_UNIVERSAL_FILENAME="standalone-universal.md"
readonly TASKS_DIRNAME="tasks"
readonly TASKS_CATALOG_FILENAME="README.md"
readonly TASK_HARNESSES_DIRNAME="harnesses"
readonly TASK_PROMPT_FILENAME="prompt.md"
readonly TASK_VERBATIM_FILENAME="verbatim.md"
readonly PROMPTS_BASE_PLACEHOLDER='<PROMPTS_BASE_URL>'
readonly RAW_REPO_BASE_URL="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"
readonly SELF_CONTAINED_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'

readonly TOC_ANCHOR_MARKER='](#'
# shellcheck disable=SC2016  # literal backticks match the documented generic adapter token
readonly ADAPTER_LOAD_TOKEN='`adapters/<slug>.md`'
readonly ADAPTER_FORBIDDEN_LINK='](adapters/<slug>.md)'
readonly ADAPTER_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly STARTER_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly TASK_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly RAW_GITHUB_URL_RE='https://raw\.githubusercontent\.com/[^[:space:]`)"'\'']+'
readonly SHOUTING_RE='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS)\b'
readonly STANDALONE_URL_RE='https?://'
readonly STANDALONE_ORG_RE='\b(melodic-software|agent-prompts)\b'
readonly MODEL_TOKENS_RE='\b(opus|sonnet|haiku|fable|mythos|gpt([0-9.-][0-9a-z.-]*)?|o[134](-mini|-pro)?|flash-lite|llama[0-9.-]*|qwen[0-9.-]*|deepseek|mistral|claude-[0-9][0-9a-z.-]*|gemini-[0-9][0-9a-z.-]*|gemini-(flash|pro|ultra|exp)[0-9a-z.-]*)\b'
readonly HOST_PATH_RE='([/](home|Users)[/][A-Za-z0-9._-]+|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/])'

declare -rA VENDOR_GROUPS=(
  [antigravity]='antigravity|grill-me'
  ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt'
  [gemini]='gemini'
  [cursor]='cursor-ide'
  [opencode]='opencode'
  [windsurf]='windsurf'
  [copilot]='copilot'
  [grok]='grok|xai'
  ['host-config']='chezmoi'
)

declare -rA GOOGLE_ALLOWED_SLUGS=(
  [antigravity]=1
  [gemini]=1
)

readonly CURSOR_CASE_RE='\bCursor\b'
readonly CURSOR_ICASE_RE='(\.cursor(/|rules)|\bcursorrules\b|\.mdc\b|\bcursor[[:space:]-]+(ide|editor|rules|skills|agent|composer)\b)'
readonly GOOGLE_ICASE_RE='\bgoogle\b'

declare -rA VALID_TASK_CATEGORIES=(
  ['Code Quality']=1
  ['Performance']=1
  ['Testing']=1
  ['UX & Copy']=1
  ['Agent Ops']=1
  ['Backlog']=1
)

declare -rA VALID_TASK_SLOTS=(
  ['Task']=1
  ['Overrides / Standalone']=1
)

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
ADAPTERS_DIR=""
ADAPTERS_EXPLICIT=0
STARTERS_DIR=""
STARTERS_EXPLICIT=0
TASKS_DIR=""
TASKS_EXPLICIT=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
PROMPTS_SET=0
ROOT_FILE=""
repo_root=""

failures=0
pointers=0
unresolved=0
orphans=0
chains=0
adapters=0
starters=0
tasks=0
root_lines=0
target_resolved=0

PROMPTS_MD=()
ADAPTER_MD=()
STARTER_MD=()
STARTER_FILES=()
TASK_MD=()
TASK_PROMPT_MD=()
TASK_VERBATIM_MD=()
TASK_HARNESS_MD=()
TASK_README_MD=()
ALL_MD=()

usage() {
  cat <<USAGE
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--starters-dir <path>] [--tasks-dir <path>] [--deny-file <path>]

Validate an operating prompts directory (default: ${DEFAULT_PROMPTS_DIR}) and its optional
top-level sibling ${ADAPTERS_DIRNAME}, ${STARTERS_DIRNAME}, and ${TASKS_DIRNAME} directories:
  1. All relative Markdown, backticked .md, and raw URL pointers resolve (unresolved = 0).
  2. Core spokes (references/, workflows/) are linked in 1 hop from ${ROOT_FILENAME} (orphans = 0,
     chains = 0); ${DEFAULT_PROMPTS_DIR}/ contains no nested ${ADAPTERS_DIRNAME}/, ${STARTERS_DIRNAME}/, or ${TASKS_DIRNAME}/ directory.
  3. Optional harness adapters (${ADAPTERS_DIRNAME}/<slug>.md) use registered lowercase hyphenated
     filenames, have chains = 0, are cataloged in ${ADAPTERS_DIRNAME}/${ADAPTERS_CATALOG_FILENAME}, and pair with ${ADAPTER_LOAD_TOKEN}
     in ${ROOT_FILENAME}.
  4. Optional human starters (${STARTERS_DIRNAME}/*.md) are cataloged in ${STARTERS_DIRNAME}/${STARTERS_CATALOG_FILENAME},
     resolve every ${RAW_REPO_BASE_URL}/<path> URL against the repository, keep
     ${STARTERS_DIRNAME}/${SELF_CONTAINED_FILENAME} byte-for-byte synced with ${DEFAULT_PROMPTS_DIR}/${ROOT_FILENAME}, and keep
     ${STARTERS_DIRNAME}/${STANDALONE_UNIVERSAL_FILENAME} free of vendor, model, URL, and org/repo leaks.
  5. Optional task slices (${TASKS_DIRNAME}/<slug>/) follow the exact file whitelist, are cataloged in
     ${TASKS_DIRNAME}/${TASKS_CATALOG_FILENAME} with closed-set Category and Slot values, validate raw URLs and
     parameter parity between README.md and ${TASK_PROMPT_FILENAME}, enforce vendor-free ${TASK_PROMPT_FILENAME} and
     single-vendor ${TASK_HARNESSES_DIRNAME}/<registered-slug>.md overlays, and exempt ${TASK_VERBATIM_FILENAME} from
     vendor, model, length, and shouting checks while still screening host paths.
  6. ${ROOT_FILENAME} <= ${ROOT_MAX_LINES} lines (notice > ${ROOT_TARGET_LINES}); checked files <= ${SPOKE_MAX_LINES} lines
     (adapter/overlay notice > ${ADAPTER_TARGET_LINES}) and require >= ${TOC_MIN_LINKS} TOC anchor links in the first ${TOC_SCAN_LINES}
     lines whenever > ${TOC_REQUIRED_LINES} lines.
  7. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS) outside ${TASK_VERBATIM_FILENAME}.
  8. Core files contain zero vendor, model, or host-path tokens; adapters and task harness overlays allow
     only their own vendor group (zero cross-vendor bleed, zero static model tokens); all files contain
     zero host paths and zero --deny-file matches.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

fail() {
  echo "FAIL: $*" >&2
  failures=$((failures + 1))
}

notice() {
  echo "NOTICE: $*" >&2
}

trim_ws() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  s="${s%"${s##*[![:space:]]}"}"
  printf '%s' "$s"
}

normalize_path() {
  local raw="$1" seg prefix=""
  [[ "$raw" == /* ]] && prefix="/"
  local -a out=()
  while IFS= read -r seg; do
    case "$seg" in
      '' | '.') continue ;;
      '..')
        ((${#out[@]})) || return 0
        out=("${out[@]:0:${#out[@]}-1}")
        ;;
      *) out+=("$seg") ;;
    esac
  done < <(printf '%s\n' "${raw//\//$'\n'}")
  (
    IFS=/
    printf '%s%s' "$prefix" "${out[*]}"
  )
}

count_toc_links() {
  local count
  count="$(head -n "$TOC_SCAN_LINES" "$1" 2>/dev/null | { grep -F -o "$TOC_ANCHOR_MARKER" || true; } | wc -l | tr -d '[:space:]')"
  printf '%s' "${count:-0}"
}

extract_md_links() {
  { grep -n -o '\][(][^)#][^)]*[)]' "$1" 2>/dev/null || true; } |
    sed -E 's/^([0-9]+):\]\(([^)]*)\)$/\1\t\2/' |
    while IFS=$'\t' read -r ln target; do
      target="${target%%#*}"
      case "$target" in
        http://* | https://* | mailto:* | *\<*\>*) continue ;;
        *.md) printf '%s\t%s\n' "$ln" "$target" ;;
        *) continue ;;
      esac
    done
}

extract_backtick_md_paths() {
  local hit ln span target
  # shellcheck disable=SC2016  # literal backticks delimit inline code spans
  { grep -n -oE '`[^`[:space:]]+`' "$1" 2>/dev/null || true; } |
    while IFS= read -r hit; do
      ln="${hit%%:*}"
      span="${hit#*:}"
      span="${span//\`/}"
      target="${span%%#*}"
      case "$target" in
        /* | *\<*\>* | *[!A-Za-z0-9._+/-]*) continue ;;
        */*.md) printf '%s\t%s\n' "$ln" "$target" ;;
        *) continue ;;
      esac
    done
}

collect_md_files() {
  local base_dir="$1" f rel
  find "$base_dir" -type f -name '*.md' | LC_ALL=C sort | while IFS= read -r f; do
    rel="${f#"$base_dir"/}"
    case "$rel" in
      node_modules/* | */node_modules/* | .git/* | */.git/* | vendor/* | */vendor/* | CHANGELOG.md | */CHANGELOG.md)
        continue
        ;;
      *) printf '%s\n' "$f" ;;
    esac
  done
}

resolve_repo_target() {
  local rel_target="$1" prefix_before prefix_dir sub
  target_resolved=0
  if [[ "$rel_target" == *\<*\>* ]]; then
    prefix_before="${rel_target%%<*}"
    prefix_dir="${prefix_before%/}"
    case "$prefix_dir" in
      "$DEFAULT_PROMPTS_DIR")
        if [[ -d "$PROMPTS_DIR" ]]; then target_resolved=1; fi
        ;;
      "$DEFAULT_PROMPTS_DIR"/*)
        sub="${prefix_dir#"$DEFAULT_PROMPTS_DIR"/}"
        if [[ -d "$PROMPTS_DIR/$sub" ]]; then target_resolved=1; fi
        ;;
      "$ADAPTERS_DIRNAME")
        if [[ -n "$ADAPTERS_DIR" ]]; then
          if [[ -d "$ADAPTERS_DIR" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$ADAPTERS_DIRNAME" ]]; then
          target_resolved=1
        fi
        ;;
      "$ADAPTERS_DIRNAME"/*)
        sub="${prefix_dir#"$ADAPTERS_DIRNAME"/}"
        if [[ -n "$ADAPTERS_DIR" ]]; then
          if [[ -d "$ADAPTERS_DIR/$sub" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$prefix_dir" ]]; then
          target_resolved=1
        fi
        ;;
      "$STARTERS_DIRNAME")
        if [[ -n "$STARTERS_DIR" ]]; then
          if [[ -d "$STARTERS_DIR" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$STARTERS_DIRNAME" ]]; then
          target_resolved=1
        fi
        ;;
      "$STARTERS_DIRNAME"/*)
        sub="${prefix_dir#"$STARTERS_DIRNAME"/}"
        if [[ -n "$STARTERS_DIR" ]]; then
          if [[ -d "$STARTERS_DIR/$sub" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$prefix_dir" ]]; then
          target_resolved=1
        fi
        ;;
      "$TASKS_DIRNAME")
        if [[ -n "$TASKS_DIR" ]]; then
          if [[ -d "$TASKS_DIR" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$TASKS_DIRNAME" ]]; then
          target_resolved=1
        fi
        ;;
      "$TASKS_DIRNAME"/*)
        sub="${prefix_dir#"$TASKS_DIRNAME"/}"
        if [[ -n "$TASKS_DIR" ]]; then
          if [[ -d "$TASKS_DIR/$sub" ]]; then target_resolved=1; fi
        elif [[ -d "$repo_root/$prefix_dir" ]]; then
          target_resolved=1
        fi
        ;;
      *)
        if [[ -n "$prefix_dir" && -d "$repo_root/$prefix_dir" ]]; then target_resolved=1; fi
        ;;
    esac
    return 0
  fi

  case "$rel_target" in
    "$DEFAULT_PROMPTS_DIR")
      if [[ -d "$PROMPTS_DIR" ]]; then target_resolved=1; fi
      ;;
    "$DEFAULT_PROMPTS_DIR"/*)
      sub="${rel_target#"$DEFAULT_PROMPTS_DIR"/}"
      if [[ -f "$PROMPTS_DIR/$sub" || -d "$PROMPTS_DIR/$sub" ]]; then target_resolved=1; fi
      ;;
    "$ADAPTERS_DIRNAME")
      if [[ -n "$ADAPTERS_DIR" ]]; then
        if [[ -d "$ADAPTERS_DIR" ]]; then target_resolved=1; fi
      elif [[ -d "$repo_root/$ADAPTERS_DIRNAME" ]]; then
        target_resolved=1
      fi
      ;;
    "$ADAPTERS_DIRNAME"/*)
      sub="${rel_target#"$ADAPTERS_DIRNAME"/}"
      if [[ -n "$ADAPTERS_DIR" ]]; then
        if [[ -f "$ADAPTERS_DIR/$sub" || -d "$ADAPTERS_DIR/$sub" ]]; then target_resolved=1; fi
      elif [[ -f "$repo_root/$rel_target" || -d "$repo_root/$rel_target" ]]; then
        target_resolved=1
      fi
      ;;
    "$STARTERS_DIRNAME")
      if [[ -n "$STARTERS_DIR" ]]; then
        if [[ -d "$STARTERS_DIR" ]]; then target_resolved=1; fi
      elif [[ -d "$repo_root/$STARTERS_DIRNAME" ]]; then
        target_resolved=1
      fi
      ;;
    "$STARTERS_DIRNAME"/*)
      sub="${rel_target#"$STARTERS_DIRNAME"/}"
      if [[ -n "$STARTERS_DIR" ]]; then
        if [[ -f "$STARTERS_DIR/$sub" || -d "$STARTERS_DIR/$sub" ]]; then target_resolved=1; fi
      elif [[ -f "$repo_root/$rel_target" || -d "$repo_root/$rel_target" ]]; then
        target_resolved=1
      fi
      ;;
    "$TASKS_DIRNAME")
      if [[ -n "$TASKS_DIR" ]]; then
        if [[ -d "$TASKS_DIR" ]]; then target_resolved=1; fi
      elif [[ -d "$repo_root/$TASKS_DIRNAME" ]]; then
        target_resolved=1
      fi
      ;;
    "$TASKS_DIRNAME"/*)
      sub="${rel_target#"$TASKS_DIRNAME"/}"
      if [[ -n "$TASKS_DIR" ]]; then
        if [[ -f "$TASKS_DIR/$sub" || -d "$TASKS_DIR/$sub" ]]; then target_resolved=1; fi
      elif [[ -f "$repo_root/$rel_target" || -d "$repo_root/$rel_target" ]]; then
        target_resolved=1
      fi
      ;;
    *)
      if [[ -f "$repo_root/$rel_target" || -d "$repo_root/$rel_target" ]]; then target_resolved=1; fi
      ;;
  esac
  return 0
}

expected_self_contained() {
  local raw_prompts_url="$1" line
  while IFS= read -r line || [[ -n "$line" ]]; do
    printf '%s\n' "${line//"$PROMPTS_BASE_PLACEHOLDER"/"$raw_prompts_url"}"
  done <"$ROOT_FILE"
  printf '%s' "$SELF_CONTAINED_FOOTER"
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -h | --help)
        usage
        exit "$EXIT_OK"
        ;;
      --prompts-dir)
        if [[ $# -lt 2 ]]; then
          echo "check-prompts.sh: --prompts-dir requires a path" >&2
          exit "$EXIT_USAGE"
        fi
        if [[ "$PROMPTS_SET" -eq 1 ]]; then
          echo "check-prompts.sh: prompts directory specified more than once" >&2
          exit "$EXIT_USAGE"
        fi
        PROMPTS_DIR="$2"
        PROMPTS_SET=1
        shift 2
        ;;
      --adapters-dir)
        if [[ $# -lt 2 ]]; then
          echo "check-prompts.sh: --adapters-dir requires a path" >&2
          exit "$EXIT_USAGE"
        fi
        ADAPTERS_DIR="$2"
        ADAPTERS_EXPLICIT=1
        shift 2
        ;;
      --starters-dir)
        if [[ $# -lt 2 ]]; then
          echo "check-prompts.sh: --starters-dir requires a path" >&2
          exit "$EXIT_USAGE"
        fi
        STARTERS_DIR="$2"
        STARTERS_EXPLICIT=1
        shift 2
        ;;
      --tasks-dir)
        if [[ $# -lt 2 ]]; then
          echo "check-prompts.sh: --tasks-dir requires a path" >&2
          exit "$EXIT_USAGE"
        fi
        TASKS_DIR="$2"
        TASKS_EXPLICIT=1
        shift 2
        ;;
      --deny-file)
        if [[ $# -lt 2 ]]; then
          echo "check-prompts.sh: --deny-file requires a path" >&2
          exit "$EXIT_USAGE"
        fi
        DENY_FILE="$2"
        shift 2
        ;;
      --*)
        echo "check-prompts.sh: unknown option: $1" >&2
        exit "$EXIT_USAGE"
        ;;
      *)
        if [[ "$PROMPTS_SET" -eq 1 ]]; then
          echo "check-prompts.sh: unexpected positional argument: $1" >&2
          exit "$EXIT_USAGE"
        fi
        PROMPTS_DIR="$1"
        PROMPTS_SET=1
        shift
        ;;
    esac
  done
}

resolve_sibling_dir() {
  local explicit="$1" current="$2" name="$3" label="$4" parent="$5" sibling
  if [[ "$explicit" -eq 1 ]]; then
    current="${current%/}"
    if [[ ! -d "$current" ]]; then
      echo "check-prompts.sh: ${label} directory not found: $current" >&2
      exit "$EXIT_USAGE"
    fi
    printf '%s' "$current"
    return 0
  fi
  if [[ "$parent" == "." ]]; then
    sibling="$name"
  else
    sibling="$parent/$name"
  fi
  if [[ -d "$sibling" ]]; then
    printf '%s' "$sibling"
  fi
}

resolve_directories() {
  local prompts_parent
  PROMPTS_DIR="${PROMPTS_DIR%/}"
  if [[ ! -d "$PROMPTS_DIR" ]]; then
    echo "check-prompts.sh: prompts directory not found: $PROMPTS_DIR" >&2
    exit "$EXIT_USAGE"
  fi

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

  if [[ -n "$DENY_FILE" && ! -f "$DENY_FILE" ]]; then
    echo "check-prompts.sh: deny file not found: $DENY_FILE" >&2
    exit "$EXIT_USAGE"
  fi
}

collect_inventory() {
  mapfile -t PROMPTS_MD < <(collect_md_files "$PROMPTS_DIR")
  if [[ -n "$ADAPTERS_DIR" ]]; then
    mapfile -t ADAPTER_MD < <(collect_md_files "$ADAPTERS_DIR")
  fi
  if [[ -n "$STARTERS_DIR" ]]; then
    mapfile -t STARTER_MD < <(collect_md_files "$STARTERS_DIR")
  fi
  if [[ -n "$TASKS_DIR" ]]; then
    mapfile -t TASK_MD < <(collect_md_files "$TASKS_DIR")
  fi
  ALL_MD=("${PROMPTS_MD[@]}" "${ADAPTER_MD[@]}" "${STARTER_MD[@]}" "${TASK_MD[@]}")
}

validate_no_nested_siblings() {
  if [[ -d "$PROMPTS_DIR/$ADAPTERS_DIRNAME" ]]; then
    fail "legacy nested ${ADAPTERS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${ADAPTERS_DIRNAME}/)"
  fi
  if [[ -d "$PROMPTS_DIR/$STARTERS_DIRNAME" ]]; then
    fail "legacy nested ${STARTERS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${STARTERS_DIRNAME}/)"
  fi
  if [[ -d "$PROMPTS_DIR/$TASKS_DIRNAME" ]]; then
    fail "legacy nested ${TASKS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${TASKS_DIRNAME}/)"
  fi
}

parent_prefix_to_repo_root() {
  local dir="$1" base_root="$2" rel_dir rest prefix="../"
  if [[ "$dir" != "$base_root" ]]; then
    rel_dir="${dir#"$base_root"/}"
    prefix="../../"
    rest="$rel_dir"
    while [[ "$rest" == */* ]]; do
      prefix+="../"
      rest="${rest#*/}"
    done
  fi
  printf '%s' "$prefix"
}

check_pointers_in_file() {
  local f="$1" base_root="$2" allow_repo_root="$3" dir ln target key parent_prefix="" repo_rel
  dir="$(dirname "$f")"
  if [[ -n "$allow_repo_root" ]]; then
    parent_prefix="$(parent_prefix_to_repo_root "$dir" "$base_root")"
  fi
  local -A seen_md=()
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    key="${ln}:${target}"
    [[ -n "${seen_md[$key]:-}" ]] && continue
    seen_md[$key]=1
    pointers=$((pointers + 1))
    if [[ -f "$dir/$target" ]]; then
      continue
    fi
    if [[ -n "$allow_repo_root" && "$target" == "$parent_prefix"* ]]; then
      repo_rel="${target#"$parent_prefix"}"
      if [[ "$repo_rel" != ../* ]]; then
        resolve_repo_target "$repo_rel"
        if ((target_resolved == 1)); then
          continue
        fi
      fi
    fi
    unresolved=$((unresolved + 1))
    fail "unresolved pointer $f:$ln -> $target"
  done < <(extract_md_links "$f")

  local -A seen_bt=()
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    key="${ln}:${target}"
    [[ -n "${seen_bt[$key]:-}" || -n "${seen_md[$key]:-}" ]] && continue
    seen_bt[$key]=1
    pointers=$((pointers + 1))
    if [[ -f "$dir/$target" ]]; then
      continue
    fi
    if [[ "$target" == ../* ]]; then
      if [[ -n "$allow_repo_root" && "$target" == "$parent_prefix"* ]]; then
        repo_rel="${target#"$parent_prefix"}"
        if [[ "$repo_rel" != ../* ]]; then
          resolve_repo_target "$repo_rel"
          if ((target_resolved == 1)); then
            continue
          fi
        fi
      fi
      unresolved=$((unresolved + 1))
      fail "unresolved pointer $f:$ln -> $target"
      continue
    fi
    if [[ -f "$base_root/$target" ]]; then
      continue
    fi
    if [[ -n "$allow_repo_root" ]]; then
      if [[ -f "$allow_repo_root/$target" ]]; then
        continue
      fi
      resolve_repo_target "$target"
      if ((target_resolved == 1)); then
        continue
      fi
    fi
    unresolved=$((unresolved + 1))
    fail "unresolved pointer $f:$ln -> $target"
  done < <(extract_backtick_md_paths "$f")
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
  for f in "${PROMPTS_MD[@]}"; do
    check_pointers_in_file "$f" "$PROMPTS_DIR" ""
  done

  if [[ -n "$ADAPTERS_DIR" ]]; then
    adapters_parent="$(dirname "$ADAPTERS_DIR")"
    for f in "${ADAPTER_MD[@]}"; do
      check_pointers_in_file "$f" "$ADAPTERS_DIR" "$adapters_parent"
    done
  fi

  if [[ -n "$STARTERS_DIR" ]]; then
    for f in "${STARTER_MD[@]}"; do
      rel="${f#"$STARTERS_DIR"/}"
      if [[ "$rel" == "$SELF_CONTAINED_FILENAME" ]]; then
        continue
      fi
      check_pointers_in_file "$f" "$STARTERS_DIR" "$repo_root"
    done
  fi

  if [[ -n "$TASKS_DIR" ]]; then
    for f in "${TASK_MD[@]}"; do
      if [[ "$(basename "$f")" == "$TASK_VERBATIM_FILENAME" ]]; then
        continue
      fi
      check_pointers_in_file "$f" "$TASKS_DIR" "$repo_root"
    done
  fi
}

validate_core_hub_and_spoke() {
  local _ln target norm f rel ln
  local -A root_targets=()
  while IFS=$'\t' read -r _ln target; do
    [[ -z "${target:-}" ]] && continue
    norm="$(normalize_path "$PROMPTS_DIR/$target")"
    if [[ -n "$norm" && -f "$norm" ]]; then
      root_targets[$norm]=1
    fi
  done < <(extract_md_links "$ROOT_FILE")

  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == */* ]] || continue
    norm="$(normalize_path "$f")"
    if [[ -z "${root_targets[$norm]:-}" ]]; then
      orphans=$((orphans + 1))
      fail "orphan spoke not linked directly from $ROOT_FILE: $f"
    fi
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      chains=$((chains + 1))
      fail "spoke-to-spoke link in $f:$ln -> $target"
    done < <(extract_md_links "$f")
  done
}

validate_adapters() {
  local adapters_readme _ln target norm f rel ln slug
  if [[ -n "$ADAPTERS_DIR" ]]; then
    adapters_readme="$ADAPTERS_DIR/$ADAPTERS_CATALOG_FILENAME"
    local -A adapter_catalog_targets=()
    if [[ -f "$adapters_readme" ]]; then
      while IFS=$'\t' read -r _ln target; do
        [[ -z "${target:-}" ]] && continue
        norm="$(normalize_path "$ADAPTERS_DIR/$target")"
        if [[ -n "$norm" && -f "$norm" ]]; then
          adapter_catalog_targets[$norm]=1
        fi
      done < <(extract_md_links "$adapters_readme")
    fi

    for f in "${ADAPTER_MD[@]}"; do
      rel="${f#"$ADAPTERS_DIR"/}"
      norm="$(normalize_path "$f")"
      case "$rel" in
        "$ADAPTERS_CATALOG_FILENAME")
          continue
          ;;
        "$ADAPTER_TEMPLATE_FILENAME")
          while IFS=$'\t' read -r ln target; do
            [[ -z "${target:-}" ]] && continue
            chains=$((chains + 1))
            fail "cross-file Markdown link in adapter template $f:$ln -> $target"
          done < <(extract_md_links "$f")
          ;;
        */*)
          fail "nested adapter path not permitted (expected ${ADAPTERS_DIRNAME}/<slug>.md): $f"
          ;;
        *)
          if [[ ! "$rel" =~ $ADAPTER_SLUG_RE ]]; then
            fail "invalid adapter filename (expected lowercase hyphenated <slug>.md): $f"
            continue
          fi
          slug="${rel%.md}"
          if [[ -z "${VENDOR_GROUPS[$slug]:-}" || "$slug" == "host-config" ]]; then
            fail "unregistered adapter harness slug '$slug': $f"
          fi
          adapters=$((adapters + 1))
          if [[ -f "$adapters_readme" && -z "${adapter_catalog_targets[$norm]:-}" ]]; then
            fail "adapter not cataloged in $adapters_readme: $f"
          fi
          while IFS=$'\t' read -r ln target; do
            [[ -z "${target:-}" ]] && continue
            chains=$((chains + 1))
            fail "cross-file Markdown link in adapter $f:$ln -> $target"
          done < <(extract_md_links "$f")
          ;;
      esac
    done

    if ((adapters > 0)); then
      if [[ ! -f "$adapters_readme" ]]; then
        fail "missing adapter catalog: $adapters_readme"
      fi
      if ! grep -Fq "$ADAPTER_LOAD_TOKEN" "$ROOT_FILE"; then
        fail "$ROOT_FILE missing generic adapter loading directive ($ADAPTER_LOAD_TOKEN)"
      fi
    fi
  fi

  if grep -Fq "$ADAPTER_FORBIDDEN_LINK" "$ROOT_FILE"; then
    fail "$ROOT_FILE must use backticked $ADAPTER_LOAD_TOKEN instead of a Markdown link with <...>"
  fi
}

validate_starters() {
  [[ -n "$STARTERS_DIR" ]] || return 0
  local starters_readme _ln target norm f rel self_contained_file expected_tmp
  starters_readme="$STARTERS_DIR/$STARTERS_CATALOG_FILENAME"
  local -A starter_catalog_targets=()
  if [[ -f "$starters_readme" ]]; then
    while IFS=$'\t' read -r _ln target; do
      [[ -z "${target:-}" ]] && continue
      norm="$(normalize_path "$STARTERS_DIR/$target")"
      if [[ -n "$norm" && -f "$norm" ]]; then
        starter_catalog_targets[$norm]=1
      fi
    done < <(extract_md_links "$starters_readme")
  fi

  local -a all_starter_files=()
  mapfile -t all_starter_files < <(find "$STARTERS_DIR" -type f | LC_ALL=C sort)
  for f in "${all_starter_files[@]}"; do
    rel="${f#"$STARTERS_DIR"/}"
    case "$rel" in
      "$STARTERS_CATALOG_FILENAME")
        continue
        ;;
      */*)
        fail "nested starter path not permitted (expected ${STARTERS_DIRNAME}/<slug>.md): $f"
        continue
        ;;
      *)
        if [[ ! "$rel" =~ $STARTER_SLUG_RE ]]; then
          fail "unexpected starter file (expected ${STARTERS_CATALOG_FILENAME} or lowercase hyphenated <slug>.md): $f"
          continue
        fi
        STARTER_FILES+=("$f")
        starters=$((starters + 1))
        norm="$(normalize_path "$f")"
        if [[ -f "$starters_readme" && -z "${starter_catalog_targets[$norm]:-}" ]]; then
          fail "starter not cataloged in $starters_readme: $f"
        fi
        validate_raw_urls_in_file "$f" "starter"
        ;;
    esac
  done

  if ((starters > 0)) && [[ ! -f "$starters_readme" ]]; then
    fail "missing starters catalog: $starters_readme"
  fi

  self_contained_file="$STARTERS_DIR/$SELF_CONTAINED_FILENAME"
  if [[ ! -f "$self_contained_file" ]]; then
    fail "missing self-contained starter: $self_contained_file"
  else
    expected_tmp="$(mktemp)"
    trap 'rm -f "${expected_tmp:-}"' EXIT
    expected_self_contained "$RAW_REPO_BASE_URL/$DEFAULT_PROMPTS_DIR" >"$expected_tmp"
    if ! cmp -s "$self_contained_file" "$expected_tmp"; then
      fail "$self_contained_file drifted from $ROOT_FILE (must match $ROOT_FILE with $PROMPTS_BASE_PLACEHOLDER substituted plus exact task footer)"
    fi
    rm -f "$expected_tmp"
    trap - EXIT
  fi
}

validate_task_catalog_metadata() {
  local tasks_readme="$1" line ln=0 target norm rest col_cat col_slot
  local catalog_row_re='^\|[[:space:]]*\[[^]]+\]\(([^)]+/README\.md)\)[[:space:]]*\|'
  while IFS= read -r line || [[ -n "$line" ]]; do
    ln=$((ln + 1))
    [[ "$line" =~ $catalog_row_re ]] || continue
    target="${BASH_REMATCH[1]}"
    norm="$(normalize_path "$TASKS_DIR/$target")"
    if [[ -n "$norm" && -f "$norm" ]]; then
      task_catalog_targets[$norm]=1
    fi
    rest="${line#|}"
    rest="${rest#*|}"
    col_cat="$(trim_ws "${rest%%|*}")"
    rest="${rest#*|}"
    col_slot="$(trim_ws "${rest%%|*}")"
    if [[ -z "${VALID_TASK_CATEGORIES[$col_cat]:-}" ]]; then
      fail "invalid task category '$col_cat' in $tasks_readme:$ln (allowed: Code Quality, Performance, Testing, UX & Copy, Agent Ops, Backlog)"
    fi
    if [[ -z "${VALID_TASK_SLOTS[$col_slot]:-}" ]]; then
      fail "invalid task slot '$col_slot' in $tasks_readme:$ln (allowed: Task, Overrides / Standalone)"
    fi
  done <"$tasks_readme"
}

validate_task_parameter_parity() {
  local slice_readme="$1" prompt_file="$2" line in_section=0 name default
  local -A prompt_params=()
  local -A readme_params=()
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local prompt_param_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`:[[:space:]]+`([^`]+)`'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local prompt_param_any_re='^-[[:space:]]+`([A-Z][A-Z0-9_]*)`'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local readme_param_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|[[:space:]]*`([^`]+)`[[:space:]]*\|'
  # shellcheck disable=SC2016  # backticks match literal Markdown inline code delimiters
  local readme_param_any_re='^\|[[:space:]]*`([A-Z][A-Z0-9_]*)`[[:space:]]*\|'

  while IFS= read -r line || [[ -n "$line" ]]; do
    if [[ "$line" == "## Parameters" ]]; then
      in_section=1
      continue
    elif [[ "$in_section" -eq 1 && "$line" == "## "* ]]; then
      break
    fi
    if [[ "$in_section" -eq 1 ]]; then
      if [[ "$line" =~ $prompt_param_re ]]; then
        name="${BASH_REMATCH[1]}"
        default="${BASH_REMATCH[2]}"
        prompt_params[$name]="$default"
      elif [[ "$line" =~ $prompt_param_any_re ]]; then
        fail "malformed parameter entry in $prompt_file (expected backticked name and default): $line"
      fi
    fi
  done <"$prompt_file"

  in_section=0
  while IFS= read -r line || [[ -n "$line" ]]; do
    if [[ "$line" == "## Parameters" ]]; then
      in_section=1
      continue
    elif [[ "$in_section" -eq 1 && "$line" == "## "* ]]; then
      break
    fi
    if [[ "$in_section" -eq 1 ]]; then
      if [[ "$line" =~ $readme_param_re ]]; then
        name="${BASH_REMATCH[1]}"
        default="${BASH_REMATCH[2]}"
        default="${default//\\|/|}"
        readme_params[$name]="$default"
      elif [[ "$line" =~ $readme_param_any_re ]]; then
        fail "malformed parameter table row in $slice_readme (expected backticked name and default): $line"
      fi
    fi
  done <"$slice_readme"

  for name in "${!prompt_params[@]}"; do
    if [[ ! -v "readme_params[$name]" ]]; then
      fail "parameter $name in $prompt_file missing from $slice_readme"
    elif [[ "${readme_params[$name]}" != "${prompt_params[$name]}" ]]; then
      fail "parameter $name default drift between $prompt_file (${prompt_params[$name]}) and $slice_readme (${readme_params[$name]})"
    fi
  done

  for name in "${!readme_params[@]}"; do
    if [[ ! -v "prompt_params[$name]" ]]; then
      fail "parameter $name in $slice_readme missing from $prompt_file"
    fi
  done
}

validate_tasks() {
  [[ -n "$TASKS_DIR" ]] || return 0
  local tasks_readme _ln target norm f rel slice_slug rest hslug
  tasks_readme="$TASKS_DIR/$TASKS_CATALOG_FILENAME"
  local -A task_catalog_targets=()
  if [[ -f "$tasks_readme" ]]; then
    validate_task_catalog_metadata "$tasks_readme"
  fi

  local -a all_task_files=()
  mapfile -t all_task_files < <(find "$TASKS_DIR" -type f | LC_ALL=C sort)
  for f in "${all_task_files[@]}"; do
    rel="${f#"$TASKS_DIR"/}"
    if [[ "$rel" == "$TASKS_CATALOG_FILENAME" ]]; then
      continue
    fi
    if [[ "$rel" != */* ]]; then
      fail "unexpected file in ${TASKS_DIRNAME}/ root (expected ${TASKS_CATALOG_FILENAME} or <slug>/...): $f"
      continue
    fi
    slice_slug="${rel%%/*}"
    rest="${rel#*/}"
    if [[ ! "$slice_slug" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $TASKS_DIR/$slice_slug"
      continue
    fi
    case "$rest" in
      "$TASKS_CATALOG_FILENAME" | "$TASK_PROMPT_FILENAME" | "$TASK_VERBATIM_FILENAME")
        ;;
      "$TASK_HARNESSES_DIRNAME"/*.md)
        hslug="${rest#"$TASK_HARNESSES_DIRNAME"/}"
        if [[ "$hslug" == */* || ! "$hslug" =~ $ADAPTER_SLUG_RE ]]; then
          fail "invalid task harness overlay filename (expected ${TASK_HARNESSES_DIRNAME}/<slug>.md): $f"
          continue
        fi
        hslug="${hslug%.md}"
        if [[ -z "${VENDOR_GROUPS[$hslug]:-}" || "$hslug" == "host-config" ]]; then
          fail "unregistered task harness overlay slug '$hslug': $f"
        fi
        ;;
      *)
        fail "unexpected file path in task slice (allowed: README.md, ${TASK_PROMPT_FILENAME}, ${TASK_VERBATIM_FILENAME}, ${TASK_HARNESSES_DIRNAME}/<slug>.md): $f"
        ;;
    esac
  done

  local -a task_slice_dirs=()
  mapfile -t task_slice_dirs < <(find "$TASKS_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
  local slice_dir slice_readme norm_readme has_prompt prompt_file verbatim_file harnesses_dir hf norm_hf ln
  for slice_dir in "${task_slice_dirs[@]}"; do
    slice_slug="${slice_dir#"$TASKS_DIR"/}"
    if [[ ! "$slice_slug" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $slice_dir"
      continue
    fi
    tasks=$((tasks + 1))
    slice_readme="$slice_dir/$TASKS_CATALOG_FILENAME"
    local -A slice_readme_targets=()
    if [[ ! -f "$slice_readme" ]]; then
      fail "task slice missing ${TASKS_CATALOG_FILENAME}: $slice_dir"
    else
      TASK_README_MD+=("$slice_readme")
      norm_readme="$(normalize_path "$slice_readme")"
      if [[ -f "$tasks_readme" && -z "${task_catalog_targets[$norm_readme]:-}" ]]; then
        orphans=$((orphans + 1))
        fail "task slice not cataloged in $tasks_readme: $slice_dir"
      fi
      while IFS=$'\t' read -r _ln target; do
        [[ -z "${target:-}" ]] && continue
        norm="$(normalize_path "$slice_dir/$target")"
        if [[ -n "$norm" && -f "$norm" ]]; then
          slice_readme_targets[$norm]=1
        fi
      done < <(extract_md_links "$slice_readme")
      validate_raw_urls_in_file "$slice_readme" "task"
    fi

    has_prompt=0
    prompt_file="$slice_dir/$TASK_PROMPT_FILENAME"
    verbatim_file="$slice_dir/$TASK_VERBATIM_FILENAME"
    if [[ -f "$prompt_file" ]]; then
      has_prompt=1
      TASK_PROMPT_MD+=("$prompt_file")
      if [[ -f "$slice_readme" ]]; then
        norm="$(normalize_path "$prompt_file")"
        if [[ -z "${slice_readme_targets[$norm]:-}" ]]; then
          orphans=$((orphans + 1))
          fail "task prompt not linked in $slice_readme: $prompt_file"
        fi
        validate_task_parameter_parity "$slice_readme" "$prompt_file"
      fi
    fi
    if [[ -f "$verbatim_file" ]]; then
      has_prompt=1
      TASK_VERBATIM_MD+=("$verbatim_file")
      if [[ -f "$slice_readme" ]]; then
        norm="$(normalize_path "$verbatim_file")"
        if [[ -z "${slice_readme_targets[$norm]:-}" ]]; then
          orphans=$((orphans + 1))
          fail "task verbatim prompt not linked in $slice_readme: $verbatim_file"
        fi
      fi
    fi
    if ((has_prompt == 0)); then
      fail "task slice missing ${TASK_PROMPT_FILENAME} or ${TASK_VERBATIM_FILENAME}: $slice_dir"
    fi

    harnesses_dir="$slice_dir/$TASK_HARNESSES_DIRNAME"
    if [[ -d "$harnesses_dir" ]]; then
      local -a slice_harness_files=()
      mapfile -t slice_harness_files < <(find "$harnesses_dir" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
      for hf in "${slice_harness_files[@]}"; do
        hslug="$(basename "$hf" .md)"
        if [[ ! "$(basename "$hf")" =~ $ADAPTER_SLUG_RE ]]; then
          continue
        fi
        TASK_HARNESS_MD+=("$hf")
        norm_hf="$(normalize_path "$hf")"
        if [[ -f "$slice_readme" && -z "${slice_readme_targets[$norm_hf]:-}" ]]; then
          orphans=$((orphans + 1))
          fail "task harness overlay not linked in $slice_readme: $hf"
        fi
        while IFS=$'\t' read -r ln target; do
          [[ -z "${target:-}" ]] && continue
          chains=$((chains + 1))
          fail "cross-file Markdown link in task harness overlay $hf:$ln -> $target"
        done < <(extract_md_links "$hf")
      done
    fi
    unset slice_readme_targets
  done

  if ((tasks > 0)) && [[ ! -f "$tasks_readme" ]]; then
    fail "missing tasks catalog: $tasks_readme"
  fi
}

check_length_and_toc() {
  local f="$1" is_adapter="$2" lines toc_links
  lines="$(wc -l <"$f" | tr -d '[:space:]')"
  if ((lines > SPOKE_MAX_LINES)); then
    fail "file exceeds ${SPOKE_MAX_LINES}-line cap: $f ($lines lines)"
  fi
  if ((is_adapter == 1 && lines > ADAPTER_TARGET_LINES)); then
    notice "adapter exceeds ${ADAPTER_TARGET_LINES}-line lean target: $f ($lines lines)"
  fi
  if ((lines > TOC_REQUIRED_LINES)); then
    toc_links="$(count_toc_links "$f")"
    if ((toc_links < TOC_MIN_LINKS)); then
      fail "file over ${TOC_REQUIRED_LINES} lines missing TOC (>=${TOC_MIN_LINKS} anchor links in first ${TOC_SCAN_LINES} lines): $f ($lines lines)"
    fi
  fi
}

validate_line_caps_and_toc() {
  local f rel
  root_lines="$(wc -l <"$ROOT_FILE" | tr -d '[:space:]')"
  if ((root_lines > ROOT_MAX_LINES)); then
    fail "$ROOT_FILE exceeds hard ${ROOT_MAX_LINES}-line cap ($root_lines lines)"
  elif ((root_lines > ROOT_TARGET_LINES)); then
    notice "$ROOT_FILE exceeds ${ROOT_TARGET_LINES}-line target ($root_lines lines; hard cap ${ROOT_MAX_LINES})"
  fi

  for f in "${PROMPTS_MD[@]}"; do
    rel="${f#"$PROMPTS_DIR"/}"
    [[ "$rel" == "$ROOT_FILENAME" ]] && continue
    check_length_and_toc "$f" 0
  done

  for f in "${ADAPTER_MD[@]}"; do
    rel="${f#"$ADAPTERS_DIR"/}"
    case "$rel" in
      "$ADAPTERS_CATALOG_FILENAME" | "$ADAPTER_TEMPLATE_FILENAME")
        check_length_and_toc "$f" 0
        ;;
      *)
        check_length_and_toc "$f" 1
        ;;
    esac
  done

  for f in "${STARTER_MD[@]}"; do
    check_length_and_toc "$f" 0
  done

  local -A task_harness_set=()
  local -A task_verbatim_set=()
  for f in "${TASK_HARNESS_MD[@]}"; do
    task_harness_set[$f]=1
  done
  for f in "${TASK_VERBATIM_MD[@]}"; do
    task_verbatim_set[$f]=1
  done

  for f in "${TASK_MD[@]}"; do
    [[ -n "${task_verbatim_set[$f]:-}" ]] && continue
    if [[ -n "${task_harness_set[$f]:-}" ]]; then
      check_length_and_toc "$f" 1
    else
      check_length_and_toc "$f" 0
    fi
  done
}

build_word_vendor_re() {
  local exclude="${1:-}" key
  local -a parts=()
  for key in "${!VENDOR_GROUPS[@]}"; do
    [[ "$key" == "$exclude" || "$key" == "cursor" ]] && continue
    parts+=("${VENDOR_GROUPS[$key]}")
  done
  local joined
  joined="$(
    IFS='|'
    printf '%s' "${parts[*]}"
  )"
  printf '\\b(%s)\\b' "$joined"
}

check_vendor_leaks_in_file() {
  local f="$1" exclude="$2" msg_prefix="$3" word_re hit
  word_re="$(build_word_vendor_re "$exclude")"
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "${msg_prefix} $f:$hit"
  done < <(grep -n -i -E "$word_re" "$f" 2>/dev/null || true)

  if [[ "$exclude" != "cursor" ]]; then
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      fail "${msg_prefix} $f:$hit"
    done < <(grep -n -i -E "$CURSOR_ICASE_RE" "$f" 2>/dev/null || true)
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      fail "${msg_prefix} $f:$hit"
    done < <(grep -n -E "$CURSOR_CASE_RE" "$f" 2>/dev/null || true)
  fi

  if [[ -z "$exclude" || -z "${GOOGLE_ALLOWED_SLUGS[$exclude]:-}" ]]; then
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      fail "${msg_prefix} $f:$hit"
    done < <(grep -n -i -E "$GOOGLE_ICASE_RE" "$f" 2>/dev/null || true)
  fi
}

check_model_tokens_in_file() {
  local f="$1" hit
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "static model token in $f:$hit"
  done < <(grep -n -i -E "$MODEL_TOKENS_RE" "$f" 2>/dev/null || true)
}

validate_isolation() {
  local f rel slug hit term standalone_file
  local -A verbatim_set=()
  for f in "${TASK_VERBATIM_MD[@]}"; do
    verbatim_set[$f]=1
  done

  for f in "${ALL_MD[@]}"; do
    [[ -n "${verbatim_set[$f]:-}" ]] && continue
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      fail "all-caps shouting marker in $f:$hit"
    done < <(grep -n -E "$SHOUTING_RE" "$f" 2>/dev/null || true)
  done

  for f in "${PROMPTS_MD[@]}" "${TASK_PROMPT_MD[@]}"; do
    check_vendor_leaks_in_file "$f" "" "vendor or tool reference in core file"
    check_model_tokens_in_file "$f"
  done

  for f in "${TASK_HARNESS_MD[@]}"; do
    slug="$(basename "$f" .md)"
    check_vendor_leaks_in_file "$f" "$slug" "cross-vendor reference in task harness overlay"
    check_model_tokens_in_file "$f"
  done

  for f in "${ADAPTER_MD[@]}"; do
    rel="${f#"$ADAPTERS_DIR"/}"
    case "$rel" in
      "$ADAPTERS_CATALOG_FILENAME")
        ;;
      "$ADAPTER_TEMPLATE_FILENAME")
        check_vendor_leaks_in_file "$f" "" "vendor or tool reference in"
        check_model_tokens_in_file "$f"
        ;;
      *.md)
        slug="${rel%.md}"
        check_vendor_leaks_in_file "$f" "$slug" "cross-vendor reference in adapter"
        check_model_tokens_in_file "$f"
        ;;
      *) ;;
    esac
  done

  for f in "${STARTER_FILES[@]}"; do
    check_model_tokens_in_file "$f"
  done

  if [[ -n "$STARTERS_DIR" ]]; then
    standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME"
    if [[ -f "$standalone_file" ]]; then
      check_vendor_leaks_in_file "$standalone_file" "" "vendor or tool reference in standalone starter"
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "external URL in standalone starter $standalone_file:$hit"
      done < <(grep -n -i -E "$STANDALONE_URL_RE" "$standalone_file" 2>/dev/null || true)
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "org or repository literal in standalone starter $standalone_file:$hit"
      done < <(grep -n -i -E "$STANDALONE_ORG_RE" "$standalone_file" 2>/dev/null || true)
    fi
  fi

  for f in "${ALL_MD[@]}"; do
    while IFS= read -r hit; do
      [[ -z "$hit" ]] && continue
      fail "host filesystem path in $f:$hit"
    done < <(grep -n -E "$HOST_PATH_RE" "$f" 2>/dev/null || true)
  done

  if [[ -n "$DENY_FILE" ]]; then
    while IFS= read -r term || [[ -n "$term" ]]; do
      term="${term%$'\r'}"
      [[ -z "$term" || "$term" == \#* ]] && continue
      for f in "${ALL_MD[@]}"; do
        while IFS= read -r hit; do
          [[ -z "$hit" ]] && continue
          fail "deny-file pattern matched in $f:$hit"
        done < <(grep -n -i -E "$term" "$f" 2>/dev/null || true)
      done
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
  validate_no_nested_siblings
  validate_pointers
  validate_core_hub_and_spoke
  validate_adapters
  validate_starters
  validate_tasks
  validate_line_caps_and_toc
  validate_isolation
  print_summary
  if ((failures == 0)); then
    exit "$EXIT_OK"
  fi
  exit "$EXIT_FAIL"
}

main "$@"
