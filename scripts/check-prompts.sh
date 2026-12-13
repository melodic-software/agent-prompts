#!/usr/bin/env bash
# Validate progressive-disclosure structure, size budgets, prose rules, isolation, starter sync, and task slices for prompts/, adapters/, starters/, and tasks/.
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
readonly SELF_CONTAINED_FILENAME="self-contained.txt"
readonly TASKS_DIRNAME="tasks"
readonly TASKS_CATALOG_FILENAME="README.md"
readonly TASK_HARNESSES_DIRNAME="harnesses"
readonly TASK_PROMPT_FILENAME="prompt.txt"
readonly TASK_VERBATIM_FILENAME="verbatim.txt"
readonly PROMPTS_BASE_PLACEHOLDER='<PROMPTS_BASE_URL>'
readonly RAW_REPO_BASE_URL="https://raw.githubusercontent.com/melodic-software/agent-prompts/main"
readonly SELF_CONTAINED_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'

readonly TOC_ANCHOR_MARKER='](#'
# shellcheck disable=SC2016  # literal backticks match the documented generic adapter token
readonly ADAPTER_LOAD_TOKEN='`adapters/<slug>.md`'
readonly ADAPTER_FORBIDDEN_LINK='](adapters/<slug>.md)'
readonly ADAPTER_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly STARTER_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*\.txt$'
readonly TASK_SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly RAW_GITHUB_URL_RE='https://raw\.githubusercontent\.com/[^[:space:]`)"'\'']+'
readonly SHOUTING_RE='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS)\b'
# Character-class delimiters avoid matching host-path scanners on this script itself.
readonly HOST_PATH_RE='([/](home|Users)[/][A-Za-z0-9._-]+|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/])'

declare -rA VENDOR_GROUPS=(
  [antigravity]='antigravity|gemini|google|grill-me'
  ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt'
  [cursor]='cursor'
  [grok]='grok|xai'
  [windsurf]='windsurf'
  [copilot]='copilot'
  ['host-config']='chezmoi'
)

usage() {
  cat <<USAGE
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--starters-dir <path>] [--tasks-dir <path>] [--deny-file <path>]

Validate an operating prompts directory (default: ${DEFAULT_PROMPTS_DIR}) and its optional
top-level sibling ${ADAPTERS_DIRNAME}, ${STARTERS_DIRNAME}, and ${TASKS_DIRNAME} directories:
  1. All relative Markdown, backticked .md, and starter raw URL pointers resolve (unresolved = 0).
  2. Core spokes (references/, workflows/) are linked in 1 hop from ${ROOT_FILENAME} (orphans = 0,
     chains = 0); ${DEFAULT_PROMPTS_DIR}/ contains no nested ${ADAPTERS_DIRNAME}/, ${STARTERS_DIRNAME}/, or ${TASKS_DIRNAME}/ directory.
  3. Optional harness adapters (${ADAPTERS_DIRNAME}/<slug>.md) use lowercase hyphenated filenames,
     have chains = 0, are cataloged in ${ADAPTERS_DIRNAME}/${ADAPTERS_CATALOG_FILENAME}, and pair with ${ADAPTER_LOAD_TOKEN}
     in ${ROOT_FILENAME}.
  4. Optional human starters (${STARTERS_DIRNAME}/*.txt) are cataloged in ${STARTERS_DIRNAME}/${STARTERS_CATALOG_FILENAME},
     resolve every ${RAW_REPO_BASE_URL}/<path> URL against the repository, and keep
     ${STARTERS_DIRNAME}/${SELF_CONTAINED_FILENAME} byte-for-byte synced with ${DEFAULT_PROMPTS_DIR}/${ROOT_FILENAME}.
  5. Optional task slices (${TASKS_DIRNAME}/<slug>/) are cataloged in ${TASKS_DIRNAME}/${TASKS_CATALOG_FILENAME},
     contain README.md plus ${TASK_PROMPT_FILENAME} and/or ${TASK_VERBATIM_FILENAME}, enforce vendor-free
     ${TASK_PROMPT_FILENAME} and single-vendor ${TASK_HARNESSES_DIRNAME}/<runtime>.md overlays, and exempt
     ${TASK_VERBATIM_FILENAME} from vendor and shouting checks while still screening host paths.
  6. ${ROOT_FILENAME} <= ${ROOT_MAX_LINES} lines (notice > ${ROOT_TARGET_LINES}); spokes and adapters <= ${SPOKE_MAX_LINES} lines (adapter
     notice > ${ADAPTER_TARGET_LINES}) and have >= ${TOC_MIN_LINKS} TOC anchor links in the first ${TOC_SCAN_LINES} lines whenever > ${TOC_REQUIRED_LINES} lines.
  7. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS) outside ${TASK_VERBATIM_FILENAME}.
  8. Core files (all files under ${DEFAULT_PROMPTS_DIR}/, ${ADAPTERS_DIRNAME}/${ADAPTER_TEMPLATE_FILENAME}, and ${TASKS_DIRNAME}/*/${TASK_PROMPT_FILENAME})
     contain zero vendor, tool, or model tokens; ${ADAPTERS_DIRNAME}/<slug>.md and ${TASKS_DIRNAME}/*/${TASK_HARNESSES_DIRNAME}/<slug>.md
     allow only their own vendor group (zero cross-vendor bleed); all files contain zero host paths and zero --deny-file matches.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
ADAPTERS_DIR=""
ADAPTERS_EXPLICIT=0
STARTERS_DIR=""
STARTERS_EXPLICIT=0
TASKS_DIR=""
TASKS_EXPLICIT=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
PROMPTS_SET=0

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

if [[ "$ADAPTERS_EXPLICIT" -eq 1 ]]; then
  ADAPTERS_DIR="${ADAPTERS_DIR%/}"
  if [[ ! -d "$ADAPTERS_DIR" ]]; then
    echo "check-prompts.sh: adapters directory not found: $ADAPTERS_DIR" >&2
    exit "$EXIT_USAGE"
  fi
else
  if [[ "$prompts_parent" == "." ]]; then
    sibling_adapters="$ADAPTERS_DIRNAME"
  else
    sibling_adapters="$prompts_parent/$ADAPTERS_DIRNAME"
  fi
  if [[ -d "$sibling_adapters" ]]; then
    ADAPTERS_DIR="$sibling_adapters"
  fi
fi

if [[ "$STARTERS_EXPLICIT" -eq 1 ]]; then
  STARTERS_DIR="${STARTERS_DIR%/}"
  if [[ ! -d "$STARTERS_DIR" ]]; then
    echo "check-prompts.sh: starters directory not found: $STARTERS_DIR" >&2
    exit "$EXIT_USAGE"
  fi
else
  if [[ "$prompts_parent" == "." ]]; then
    sibling_starters="$STARTERS_DIRNAME"
  else
    sibling_starters="$prompts_parent/$STARTERS_DIRNAME"
  fi
  if [[ -d "$sibling_starters" ]]; then
    STARTERS_DIR="$sibling_starters"
  fi
fi

if [[ "$TASKS_EXPLICIT" -eq 1 ]]; then
  TASKS_DIR="${TASKS_DIR%/}"
  if [[ ! -d "$TASKS_DIR" ]]; then
    echo "check-prompts.sh: tasks directory not found: $TASKS_DIR" >&2
    exit "$EXIT_USAGE"
  fi
else
  if [[ "$prompts_parent" == "." ]]; then
    sibling_tasks="$TASKS_DIRNAME"
  else
    sibling_tasks="$prompts_parent/$TASKS_DIRNAME"
  fi
  if [[ -d "$sibling_tasks" ]]; then
    TASKS_DIR="$sibling_tasks"
  fi
fi

if [[ -n "$DENY_FILE" && ! -f "$DENY_FILE" ]]; then
  echo "check-prompts.sh: deny file not found: $DENY_FILE" >&2
  exit "$EXIT_USAGE"
fi

failures=0
fail() {
  echo "FAIL: $*" >&2
  failures=$((failures + 1))
}

notice() {
  echo "NOTICE: $*" >&2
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

extract_txt_links() {
  { grep -n -o '\][(][^)#][^)]*[)]' "$1" 2>/dev/null || true; } |
    sed -E 's/^([0-9]+):\]\(([^)]*)\)$/\1\t\2/' |
    while IFS=$'\t' read -r ln target; do
      target="${target%%#*}"
      case "$target" in
        http://* | https://* | mailto:* | *\<*\>*) continue ;;
        *.txt) printf '%s\t%s\n' "$ln" "$target" ;;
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

collect_txt_files() {
  local base_dir="$1"
  find "$base_dir" -type f -name '*.txt' | LC_ALL=C sort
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
        if [[ (-n "$ADAPTERS_DIR" && -d "$ADAPTERS_DIR") || -d "$repo_root/$ADAPTERS_DIRNAME" ]]; then target_resolved=1; fi
        ;;
      "$ADAPTERS_DIRNAME"/*)
        sub="${prefix_dir#"$ADAPTERS_DIRNAME"/}"
        if [[ (-n "$ADAPTERS_DIR" && -d "$ADAPTERS_DIR/$sub") || -d "$repo_root/$prefix_dir" ]]; then target_resolved=1; fi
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
      if [[ (-n "$ADAPTERS_DIR" && -d "$ADAPTERS_DIR") || -d "$repo_root/$ADAPTERS_DIRNAME" ]]; then target_resolved=1; fi
      ;;
    "$ADAPTERS_DIRNAME"/*)
      sub="${rel_target#"$ADAPTERS_DIRNAME"/}"
      if [[ (-n "$ADAPTERS_DIR" && (-f "$ADAPTERS_DIR/$sub" || -d "$ADAPTERS_DIR/$sub")) || -f "$repo_root/$rel_target" || -d "$repo_root/$rel_target" ]]; then target_resolved=1; fi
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

mapfile -t PROMPTS_MD < <(collect_md_files "$PROMPTS_DIR")
ADAPTER_MD=()
if [[ -n "$ADAPTERS_DIR" ]]; then
  mapfile -t ADAPTER_MD < <(collect_md_files "$ADAPTERS_DIR")
fi

STARTER_MD=()
STARTER_TXT=()
if [[ -n "$STARTERS_DIR" ]]; then
  mapfile -t STARTER_MD < <(collect_md_files "$STARTERS_DIR")
  mapfile -t STARTER_TXT < <(collect_txt_files "$STARTERS_DIR")
fi

TASK_MD=()
TASK_TXT=()
TASK_PROMPT_TXT=()
TASK_VERBATIM_TXT=()
TASK_HARNESS_MD=()
if [[ -n "$TASKS_DIR" ]]; then
  mapfile -t TASK_MD < <(collect_md_files "$TASKS_DIR")
  mapfile -t TASK_TXT < <(collect_txt_files "$TASKS_DIR")
fi

ALL_MD=("${PROMPTS_MD[@]}" "${ADAPTER_MD[@]}" "${STARTER_MD[@]}" "${TASK_MD[@]}")
ALL_TEXT_FILES=("${ALL_MD[@]}" "${STARTER_TXT[@]}" "${TASK_TXT[@]}")

# Disallow legacy adapters/, starters/, or tasks/ nested inside the vendor-free prompt library.
if [[ -d "$PROMPTS_DIR/$ADAPTERS_DIRNAME" ]]; then
  fail "legacy nested ${ADAPTERS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${ADAPTERS_DIRNAME}/)"
fi
if [[ -d "$PROMPTS_DIR/$STARTERS_DIRNAME" ]]; then
  fail "legacy nested ${STARTERS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${STARTERS_DIRNAME}/)"
fi
if [[ -d "$PROMPTS_DIR/$TASKS_DIRNAME" ]]; then
  fail "legacy nested ${TASKS_DIRNAME} directory not permitted inside $PROMPTS_DIR (move to sibling ${TASKS_DIRNAME}/)"
fi

# 1. Pointer resolution across prompt library, optional adapter, and optional starter Markdown files
pointers=0
unresolved=0

check_pointers_in_file() {
  local f="$1" base_root="$2" allow_repo_root="$3" dir ln target key
  dir="$(dirname "$f")"
  local -A seen_ptr=()
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    key="${ln}:${target}"
    [[ -n "${seen_ptr[$key]:-}" ]] && continue
    seen_ptr[$key]=1
    pointers=$((pointers + 1))
    if [[ -f "$dir/$target" || -f "$base_root/$target" ]]; then
      continue
    fi
    if [[ -n "$allow_repo_root" && -f "$allow_repo_root/$target" ]]; then
      continue
    fi
    if [[ -n "$allow_repo_root" && "$target" == ../* && -f "$allow_repo_root/${target#../}" ]]; then
      continue
    fi
    unresolved=$((unresolved + 1))
    fail "unresolved pointer $f:$ln -> $target"
  done < <(
    extract_md_links "$f"
    extract_backtick_md_paths "$f"
  )
}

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
    check_pointers_in_file "$f" "$STARTERS_DIR" "$repo_root"
  done
fi

if [[ -n "$TASKS_DIR" ]]; then
  for f in "${TASK_MD[@]}"; do
    check_pointers_in_file "$f" "$TASKS_DIR" "$repo_root"
  done
fi

# 2. Core hub-and-spoke checks (orphans = 0, chains = 0)
declare -A root_targets=()
while IFS=$'\t' read -r _ln target; do
  [[ -z "${target:-}" ]] && continue
  norm="$(normalize_path "$PROMPTS_DIR/$target")"
  if [[ -n "$norm" && -f "$norm" ]]; then
    root_targets[$norm]=1
  fi
done < <(extract_md_links "$ROOT_FILE")

orphans=0
chains=0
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

# 3. Optional top-level adapters/ catalog, naming, and chain checks
adapters=0
if [[ -n "$ADAPTERS_DIR" ]]; then
  ADAPTERS_README="$ADAPTERS_DIR/$ADAPTERS_CATALOG_FILENAME"
  declare -A adapter_catalog_targets=()
  if [[ -f "$ADAPTERS_README" ]]; then
    while IFS=$'\t' read -r _ln target; do
      [[ -z "${target:-}" ]] && continue
      norm="$(normalize_path "$ADAPTERS_DIR/$target")"
      if [[ -n "$norm" && -f "$norm" ]]; then
        adapter_catalog_targets[$norm]=1
      fi
    done < <(extract_md_links "$ADAPTERS_README")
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
        fi
        adapters=$((adapters + 1))
        if [[ -f "$ADAPTERS_README" && -z "${adapter_catalog_targets[$norm]:-}" ]]; then
          fail "adapter not cataloged in $ADAPTERS_README: $f"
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
    if [[ ! -f "$ADAPTERS_README" ]]; then
      fail "missing adapter catalog: $ADAPTERS_README"
    fi
    if ! grep -Fq "$ADAPTER_LOAD_TOKEN" "$ROOT_FILE"; then
      fail "$ROOT_FILE missing generic adapter loading directive ($ADAPTER_LOAD_TOKEN)"
    fi
  fi
fi

if grep -Fq "$ADAPTER_FORBIDDEN_LINK" "$ROOT_FILE"; then
  fail "$ROOT_FILE must use backticked $ADAPTER_LOAD_TOKEN instead of a Markdown link with <...>"
fi

# 4. Optional top-level starters/ catalog, raw URL resolution, and self-contained sync checks
starters=0
if [[ -n "$STARTERS_DIR" ]]; then
  STARTERS_README="$STARTERS_DIR/$STARTERS_CATALOG_FILENAME"
  declare -A starter_catalog_targets=()
  if [[ -f "$STARTERS_README" ]]; then
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      pointers=$((pointers + 1))
      norm="$(normalize_path "$STARTERS_DIR/$target")"
      if [[ -n "$norm" && -f "$norm" ]]; then
        starter_catalog_targets[$norm]=1
      else
        unresolved=$((unresolved + 1))
        fail "unresolved starter link $STARTERS_README:$ln -> $target"
      fi
    done < <(extract_txt_links "$STARTERS_README")
  fi

  for f in "${STARTER_TXT[@]}"; do
    rel="${f#"$STARTERS_DIR"/}"
    norm="$(normalize_path "$f")"
    case "$rel" in
      */*)
        fail "nested starter path not permitted (expected ${STARTERS_DIRNAME}/<slug>.txt): $f"
        ;;
      *)
        if [[ ! "$rel" =~ $STARTER_SLUG_RE ]]; then
          fail "invalid starter filename (expected lowercase hyphenated <slug>.txt): $f"
        fi
        starters=$((starters + 1))
        if [[ -f "$STARTERS_README" && -z "${starter_catalog_targets[$norm]:-}" ]]; then
          fail "starter not cataloged in $STARTERS_README: $f"
        fi
        while IFS= read -r hit; do
          [[ -z "$hit" ]] && continue
          ln="${hit%%:*}"
          url="${hit#*:}"
          url="${url%[.,;:]}"
          pointers=$((pointers + 1))
          if [[ "$url" != "$RAW_REPO_BASE_URL"/* ]]; then
            unresolved=$((unresolved + 1))
            fail "starter raw URL outside $RAW_REPO_BASE_URL in $f:$ln -> $url"
            continue
          fi
          rel_target="${url#"$RAW_REPO_BASE_URL"/}"
          resolve_repo_target "$rel_target"
          if ((target_resolved == 0)); then
            unresolved=$((unresolved + 1))
            fail "broken starter raw URL in $f:$ln -> $url (missing $rel_target)"
          fi
        done < <(grep -n -oE "$RAW_GITHUB_URL_RE" "$f" 2>/dev/null || true)
        ;;
    esac
  done

  if ((starters > 0)) && [[ ! -f "$STARTERS_README" ]]; then
    fail "missing starters catalog: $STARTERS_README"
  fi

  self_contained_file="$STARTERS_DIR/$SELF_CONTAINED_FILENAME"
  if [[ ! -f "$self_contained_file" ]]; then
    fail "missing self-contained starter: $self_contained_file"
  else
    expected_tmp="$(mktemp)"
    trap 'rm -f "$expected_tmp"' EXIT
    expected_self_contained "$RAW_REPO_BASE_URL/$DEFAULT_PROMPTS_DIR" >"$expected_tmp"
    if ! cmp -s "$self_contained_file" "$expected_tmp"; then
      fail "$self_contained_file drifted from $ROOT_FILE (must match $ROOT_FILE with $PROMPTS_BASE_PLACEHOLDER substituted plus exact task footer)"
    fi
    rm -f "$expected_tmp"
    trap - EXIT
  fi
fi

# 5. Optional top-level tasks/ vertical slices, catalog, prompt/verbatim contracts, and harness overlays
tasks=0
if [[ -n "$TASKS_DIR" ]]; then
  TASKS_README="$TASKS_DIR/$TASKS_CATALOG_FILENAME"
  declare -A task_catalog_targets=()
  if [[ -f "$TASKS_README" ]]; then
    while IFS=$'\t' read -r _ln target; do
      [[ -z "${target:-}" ]] && continue
      norm="$(normalize_path "$TASKS_DIR/$target")"
      if [[ -n "$norm" && -f "$norm" ]]; then
        task_catalog_targets[$norm]=1
      fi
    done < <(extract_md_links "$TASKS_README")
  fi

  mapfile -t TASK_SLICE_DIRS < <(find "$TASKS_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
  for slice_dir in "${TASK_SLICE_DIRS[@]}"; do
    slice_slug="${slice_dir#"$TASKS_DIR"/}"
    if [[ ! "$slice_slug" =~ $TASK_SLUG_RE ]]; then
      fail "invalid task slice directory (expected lowercase hyphenated <slug>): $slice_dir"
      continue
    fi
    tasks=$((tasks + 1))
    slice_readme="$slice_dir/$TASKS_CATALOG_FILENAME"
    if [[ ! -f "$slice_readme" ]]; then
      fail "task slice missing ${TASKS_CATALOG_FILENAME}: $slice_dir"
    else
      norm_readme="$(normalize_path "$slice_readme")"
      if [[ -f "$TASKS_README" && -z "${task_catalog_targets[$norm_readme]:-}" ]]; then
        orphans=$((orphans + 1))
        fail "task slice not cataloged in $TASKS_README: $slice_dir"
      fi
      while IFS=$'\t' read -r ln target; do
        [[ -z "${target:-}" ]] && continue
        pointers=$((pointers + 1))
        norm_txt="$(normalize_path "$slice_dir/$target")"
        if [[ -z "$norm_txt" || ! -f "$norm_txt" ]]; then
          unresolved=$((unresolved + 1))
          fail "unresolved task text link $slice_readme:$ln -> $target"
        fi
      done < <(extract_txt_links "$slice_readme")
    fi

    has_prompt=0
    if [[ -f "$slice_dir/$TASK_PROMPT_FILENAME" ]]; then
      has_prompt=1
      TASK_PROMPT_TXT+=("$slice_dir/$TASK_PROMPT_FILENAME")
    fi
    if [[ -f "$slice_dir/$TASK_VERBATIM_FILENAME" ]]; then
      has_prompt=1
      TASK_VERBATIM_TXT+=("$slice_dir/$TASK_VERBATIM_FILENAME")
    fi
    if ((has_prompt == 0)); then
      fail "task slice missing ${TASK_PROMPT_FILENAME} or ${TASK_VERBATIM_FILENAME}: $slice_dir"
    fi

    harnesses_dir="$slice_dir/$TASK_HARNESSES_DIRNAME"
    if [[ -d "$harnesses_dir" ]]; then
      declare -A slice_harness_targets=()
      if [[ -f "$slice_readme" ]]; then
        while IFS=$'\t' read -r _ln target; do
          [[ -z "${target:-}" ]] && continue
          norm_h="$(normalize_path "$slice_dir/$target")"
          if [[ -n "$norm_h" && -f "$norm_h" ]]; then
            slice_harness_targets[$norm_h]=1
          fi
        done < <(extract_md_links "$slice_readme")
      fi
      mapfile -t SLICE_HARNESS_FILES < <(find "$harnesses_dir" -type f -name '*.md' | LC_ALL=C sort)
      for hf in "${SLICE_HARNESS_FILES[@]}"; do
        hrel="${hf#"$harnesses_dir"/}"
        if [[ "$hrel" == */* || ! "$hrel" =~ $ADAPTER_SLUG_RE ]]; then
          fail "invalid task harness overlay filename (expected ${TASK_HARNESSES_DIRNAME}/<slug>.md): $hf"
          continue
        fi
        TASK_HARNESS_MD+=("$hf")
        norm_hf="$(normalize_path "$hf")"
        if [[ -f "$slice_readme" && -z "${slice_harness_targets[$norm_hf]:-}" ]]; then
          orphans=$((orphans + 1))
          fail "task harness overlay not linked in $slice_readme: $hf"
        fi
        while IFS=$'\t' read -r ln target; do
          [[ -z "${target:-}" ]] && continue
          chains=$((chains + 1))
          fail "cross-file Markdown link in task harness overlay $hf:$ln -> $target"
        done < <(extract_md_links "$hf")
      done
      unset slice_harness_targets
    fi
  done

  for tf in "${TASK_TXT[@]}"; do
    base_tf="$(basename "$tf")"
    if [[ "$base_tf" != "$TASK_PROMPT_FILENAME" && "$base_tf" != "$TASK_VERBATIM_FILENAME" ]]; then
      fail "unexpected .txt file in ${TASKS_DIRNAME}/ (expected ${TASK_PROMPT_FILENAME} or ${TASK_VERBATIM_FILENAME}): $tf"
    fi
  done

  if ((tasks > 0)) && [[ ! -f "$TASKS_README" ]]; then
    fail "missing tasks catalog: $TASKS_README"
  fi
fi

# 5. Line caps and spoke/adapter TOC rule
root_lines="$(wc -l <"$ROOT_FILE" | tr -d '[:space:]')"
if ((root_lines > ROOT_MAX_LINES)); then
  fail "$ROOT_FILE exceeds hard ${ROOT_MAX_LINES}-line cap ($root_lines lines)"
elif ((root_lines > ROOT_TARGET_LINES)); then
  notice "$ROOT_FILE exceeds ${ROOT_TARGET_LINES}-line target ($root_lines lines; hard cap ${ROOT_MAX_LINES})"
fi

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

for f in "${PROMPTS_MD[@]}"; do
  rel="${f#"$PROMPTS_DIR"/}"
  [[ "$rel" == */* ]] || continue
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

for f in "${TASK_MD[@]}"; do
  check_length_and_toc "$f" 0
done

# 7. Zero all-caps shouting markers (verbatim.txt exempt to preserve untouched third-party captures)
declare -A verbatim_set=()
for vf in "${TASK_VERBATIM_TXT[@]}"; do
  verbatim_set[$vf]=1
done

for f in "${ALL_TEXT_FILES[@]}"; do
  [[ -n "${verbatim_set[$f]:-}" ]] && continue
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "all-caps shouting marker in $f:$hit"
  done < <(grep -n -E "$SHOUTING_RE" "$f" 2>/dev/null || true)
done

# 7. Vendor-group isolation (100% vendor-free prompts/ + self-only adapter isolation) and host-path guard
build_vendor_re() {
  local exclude="${1:-}" key
  local -a parts=()
  for key in "${!VENDOR_GROUPS[@]}"; do
    [[ "$key" == "$exclude" ]] && continue
    parts+=("${VENDOR_GROUPS[$key]}")
  done
  local joined
  joined="$(
    IFS='|'
    printf '%s' "${parts[*]}"
  )"
  printf '\\b(%s)\\b' "$joined"
}

all_vendors_re="$(build_vendor_re)"

for f in "${PROMPTS_MD[@]}" "${TASK_PROMPT_TXT[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "vendor or tool reference in core file $f:$hit"
  done < <(grep -n -i -E "$all_vendors_re" "$f" 2>/dev/null || true)
done

for f in "${TASK_HARNESS_MD[@]}"; do
  slug="$(basename "$f" .md)"
  other_vendors_re="$(build_vendor_re "$slug")"
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "cross-vendor reference in task harness overlay $f:$hit"
  done < <(grep -n -i -E "$other_vendors_re" "$f" 2>/dev/null || true)
done

for f in "${ADAPTER_MD[@]}"; do
  rel="${f#"$ADAPTERS_DIR"/}"
  case "$rel" in
    "$ADAPTERS_CATALOG_FILENAME")
      # Human catalog intentionally lists available harness names.
      ;;
    "$ADAPTER_TEMPLATE_FILENAME")
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "vendor or tool reference in $f:$hit"
      done < <(grep -n -i -E "$all_vendors_re" "$f" 2>/dev/null || true)
      ;;
    *.md)
      slug="${rel%.md}"
      other_vendors_re="$(build_vendor_re "$slug")"
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "cross-vendor reference in adapter $f:$hit"
      done < <(grep -n -i -E "$other_vendors_re" "$f" 2>/dev/null || true)
      ;;
    *) ;;
  esac
done

for f in "${ALL_TEXT_FILES[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "host filesystem path in $f:$hit"
  done < <(grep -n -E "$HOST_PATH_RE" "$f" 2>/dev/null || true)
done

if [[ -n "$DENY_FILE" ]]; then
  while IFS= read -r term || [[ -n "$term" ]]; do
    term="${term%$'\r'}"
    [[ -z "$term" || "$term" == \#* ]] && continue
    for f in "${ALL_TEXT_FILES[@]}"; do
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "deny-file pattern matched in $f:$hit"
      done < <(grep -n -i -E "$term" "$f" 2>/dev/null || true)
    done
  done <"$DENY_FILE"
fi

printf 'summary\tfiles=%s\tadapters=%s\tstarters=%s\ttasks=%s\tpointers=%s\tunresolved=%s\torphans=%s\tchains=%s\troot_lines=%s\tfailures=%s\n' \
  "${#ALL_MD[@]}" "$adapters" "$starters" "$tasks" "$pointers" "$unresolved" "$orphans" "$chains" "$root_lines" "$failures"

if ((failures == 0)); then
  exit "$EXIT_OK"
fi
exit "$EXIT_FAIL"
