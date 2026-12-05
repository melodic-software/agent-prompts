#!/usr/bin/env bash
# Validate progressive-disclosure structure, size budgets, prose rules, and isolation for prompts/ and optional sibling adapters/.
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage: check-prompts.sh [prompts-dir] [--prompts-dir <path>] [--adapters-dir <path>] [--deny-file <path>]

Validate an operating prompts directory (default: prompts) and its optional
top-level sibling adapters directory (auto-discovered at <parent>/adapters):
  1. All relative Markdown and backticked .md pointers resolve (unresolved = 0).
  2. Core spokes (references/, workflows/) are linked in 1 hop from ROOT.md (orphans = 0,
     chains = 0); prompts/ contains no nested adapters/ directory.
  3. Optional harness adapters (adapters/<slug>.md) use lowercase hyphenated filenames,
     have chains = 0, are cataloged in adapters/README.md, and pair with `adapters/<slug>.md`
     in ROOT.md.
  4. ROOT.md <= 150 lines (notice > 120); spokes and adapters <= 500 lines and have >= 3 TOC
     anchor links in the first 40 lines whenever > 100 lines.
  5. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS).
  6. Core files (all files under prompts/ plus adapters/_template.md) contain zero vendor,
     tool, or model tokens; adapters/<slug>.md allows only its own vendor group (zero
     cross-vendor bleed); all files contain zero host paths and zero --deny-file matches.

Exit: 0 on pass, 1 on validation failure, 2 on usage error.
USAGE
}

PROMPTS_DIR="prompts"
ADAPTERS_DIR=""
ADAPTERS_EXPLICIT=0
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
PROMPTS_SET=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h | --help)
      usage
      exit 0
      ;;
    --prompts-dir)
      if [[ $# -lt 2 ]]; then
        echo "check-prompts.sh: --prompts-dir requires a path" >&2
        exit 2
      fi
      if [[ "$PROMPTS_SET" -eq 1 ]]; then
        echo "check-prompts.sh: prompts directory specified more than once" >&2
        exit 2
      fi
      PROMPTS_DIR="$2"
      PROMPTS_SET=1
      shift 2
      ;;
    --adapters-dir)
      if [[ $# -lt 2 ]]; then
        echo "check-prompts.sh: --adapters-dir requires a path" >&2
        exit 2
      fi
      ADAPTERS_DIR="$2"
      ADAPTERS_EXPLICIT=1
      shift 2
      ;;
    --deny-file)
      if [[ $# -lt 2 ]]; then
        echo "check-prompts.sh: --deny-file requires a path" >&2
        exit 2
      fi
      DENY_FILE="$2"
      shift 2
      ;;
    --*)
      echo "check-prompts.sh: unknown option: $1" >&2
      exit 2
      ;;
    *)
      if [[ "$PROMPTS_SET" -eq 1 ]]; then
        echo "check-prompts.sh: unexpected positional argument: $1" >&2
        exit 2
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
  exit 2
fi

ROOT_FILE="$PROMPTS_DIR/ROOT.md"
if [[ ! -f "$ROOT_FILE" ]]; then
  echo "check-prompts.sh: missing root prompt: $ROOT_FILE" >&2
  exit 1
fi

if [[ "$ADAPTERS_EXPLICIT" -eq 1 ]]; then
  ADAPTERS_DIR="${ADAPTERS_DIR%/}"
  if [[ ! -d "$ADAPTERS_DIR" ]]; then
    echo "check-prompts.sh: adapters directory not found: $ADAPTERS_DIR" >&2
    exit 2
  fi
else
  prompts_parent="$(dirname "$PROMPTS_DIR")"
  if [[ "$prompts_parent" == "." ]]; then
    sibling_adapters="adapters"
  else
    sibling_adapters="$prompts_parent/adapters"
  fi
  if [[ -d "$sibling_adapters" ]]; then
    ADAPTERS_DIR="$sibling_adapters"
  fi
fi

if [[ -n "$DENY_FILE" && ! -f "$DENY_FILE" ]]; then
  echo "check-prompts.sh: deny file not found: $DENY_FILE" >&2
  exit 2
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

has_toc() {
  local n
  n="$(head -n 40 "$1" 2>/dev/null | grep -o '](#' | wc -l | tr -d '[:space:]')"
  if ((${n:-0} >= 3)); then
    printf 'yes'
  else
    printf 'no'
  fi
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

mapfile -t PROMPTS_MD < <(collect_md_files "$PROMPTS_DIR")
ADAPTER_MD=()
if [[ -n "$ADAPTERS_DIR" ]]; then
  mapfile -t ADAPTER_MD < <(collect_md_files "$ADAPTERS_DIR")
fi

ALL_MD=("${PROMPTS_MD[@]}" "${ADAPTER_MD[@]}")

# Disallow legacy adapters/ nested inside the vendor-free prompt library.
if [[ -d "$PROMPTS_DIR/adapters" ]]; then
  fail "legacy nested adapters directory not permitted inside $PROMPTS_DIR (move to sibling adapters/)"
fi

# 1. Pointer resolution across prompt library and optional adapter Markdown files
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

repo_root=""
if [[ -n "$ADAPTERS_DIR" ]]; then
  repo_root="$(dirname "$ADAPTERS_DIR")"
  for f in "${ADAPTER_MD[@]}"; do
    check_pointers_in_file "$f" "$ADAPTERS_DIR" "$repo_root"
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
  ADAPTERS_README="$ADAPTERS_DIR/README.md"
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
      README.md)
        continue
        ;;
      _template.md)
        while IFS=$'\t' read -r ln target; do
          [[ -z "${target:-}" ]] && continue
          chains=$((chains + 1))
          fail "cross-file Markdown link in adapter template $f:$ln -> $target"
        done < <(extract_md_links "$f")
        ;;
      */*)
        fail "nested adapter path not permitted (expected adapters/<slug>.md): $f"
        ;;
      *)
        if [[ ! "$rel" =~ ^[a-z0-9]+(-[a-z0-9]+)*\.md$ ]]; then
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
    # shellcheck disable=SC2016  # literal backticks match the documented generic adapter token
    if ! grep -Fq '`adapters/<slug>.md`' "$ROOT_FILE"; then
      fail "$ROOT_FILE missing generic adapter loading directive (\`adapters/<slug>.md\`)"
    fi
  fi
fi

if grep -Fq '](adapters/<slug>.md)' "$ROOT_FILE"; then
  fail "$ROOT_FILE must use backticked \`adapters/<slug>.md\` instead of a Markdown link with <...>"
fi

# 4. Line caps and spoke/adapter TOC rule
root_lines="$(wc -l <"$ROOT_FILE" | tr -d '[:space:]')"
if ((root_lines > 150)); then
  fail "$ROOT_FILE exceeds hard 150-line cap ($root_lines lines)"
elif ((root_lines > 120)); then
  notice "$ROOT_FILE exceeds 120-line target ($root_lines lines; hard cap 150)"
fi

check_length_and_toc() {
  local f="$1" is_adapter="$2" lines toc_status
  lines="$(wc -l <"$f" | tr -d '[:space:]')"
  if ((lines > 500)); then
    fail "file exceeds 500-line cap: $f ($lines lines)"
  fi
  if ((lines > 100)); then
    if [[ "$is_adapter" == "yes" ]]; then
      notice "adapter exceeds 100-line lean target: $f ($lines lines)"
    fi
    toc_status="$(has_toc "$f")"
    if [[ "$toc_status" != "yes" ]]; then
      fail "file over 100 lines missing TOC (>=3 anchor links in first 40 lines): $f ($lines lines)"
    fi
  fi
}

for f in "${PROMPTS_MD[@]}"; do
  rel="${f#"$PROMPTS_DIR"/}"
  [[ "$rel" == */* ]] || continue
  check_length_and_toc "$f" "no"
done

for f in "${ADAPTER_MD[@]}"; do
  rel="${f#"$ADAPTERS_DIR"/}"
  case "$rel" in
    README.md | _template.md) check_length_and_toc "$f" "no" ;;
    *) check_length_and_toc "$f" "yes" ;;
  esac
done

# 5. Zero all-caps shouting markers
shouting_re='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS)\b'
for f in "${ALL_MD[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "all-caps shouting marker in $f:$hit"
  done < <(grep -n -E "$shouting_re" "$f" 2>/dev/null || true)
done

# 6. Vendor-group isolation (100% vendor-free prompts/ + self-only adapter isolation) and host-path guard
declare -A VENDOR_GROUPS=(
  [antigravity]='antigravity|gemini|google|grill-me'
  ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt'
  [cursor]='cursor'
  [windsurf]='windsurf'
  [copilot]='copilot'
  ['host-config']='chezmoi'
)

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
# Character-class delimiters avoid matching host-path scanners on this script itself.
host_path_re='([/](home|Users)[/][A-Za-z0-9._-]+|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/])'

for f in "${PROMPTS_MD[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "vendor or tool reference in core file $f:$hit"
  done < <(grep -n -i -E "$all_vendors_re" "$f" 2>/dev/null || true)
done

for f in "${ADAPTER_MD[@]}"; do
  rel="${f#"$ADAPTERS_DIR"/}"
  case "$rel" in
    README.md)
      # Human catalog intentionally lists available harness names.
      ;;
    _template.md)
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

for f in "${ALL_MD[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "host filesystem path in $f:$hit"
  done < <(grep -n -E "$host_path_re" "$f" 2>/dev/null || true)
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

printf 'summary\tfiles=%s\tadapters=%s\tpointers=%s\tunresolved=%s\torphans=%s\tchains=%s\troot_lines=%s\tfailures=%s\n' \
  "${#ALL_MD[@]}" "$adapters" "$pointers" "$unresolved" "$orphans" "$chains" "$root_lines" "$failures"

((failures == 0))
