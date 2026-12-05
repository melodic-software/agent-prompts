#!/usr/bin/env bash
# Validate progressive-disclosure structure, size budgets, prose rules, and isolation for prompts/.
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage: check-prompts.sh [pack-dir] [--deny-file <path>]

Validate a progressive-disclosure prompt pack directory (default: prompts):
  1. All relative Markdown and backticked .md pointers resolve (unresolved = 0).
  2. Core spokes (modules/, workflows/) are linked in 1 hop from ROOT.md (orphans = 0, chains = 0).
     Optional harness adapters (adapters/<slug>.md) use lowercase hyphenated filenames, have
     chains = 0, are cataloged in adapters/README.md, and pair with `adapters/<slug>.md` in ROOT.md.
  3. ROOT.md <= 150 lines (notice > 120); spokes and adapters <= 500 lines and have >= 3 TOC
     anchor links in the first 40 lines whenever > 100 lines.
  4. Zero all-caps shouting markers (IMPORTANT, MUST, NEVER, CRITICAL, ALWAYS).
  5. Core files (ROOT.md, README.md, modules/, workflows/, adapters/_template.md) contain zero
     vendor/tool/model tokens; adapters/<slug>.md allows only its own vendor group (zero
     cross-vendor bleed); all files contain zero host paths and zero --deny-file matches.

Exit: 0 on pass, 1 on validation failure, 2 on usage error.
USAGE
}

PACK_DIR="prompts"
DENY_FILE="${CHECK_PROMPTS_DENY_FILE:-}"
PACK_SET=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h | --help)
      usage
      exit 0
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
      if [[ "$PACK_SET" -eq 1 ]]; then
        echo "check-prompts.sh: unexpected positional argument: $1" >&2
        exit 2
      fi
      PACK_DIR="$1"
      PACK_SET=1
      shift
      ;;
  esac
done

PACK_DIR="${PACK_DIR%/}"
if [[ ! -d "$PACK_DIR" ]]; then
  echo "check-prompts.sh: pack directory not found: $PACK_DIR" >&2
  exit 2
fi

ROOT_FILE="$PACK_DIR/ROOT.md"
if [[ ! -f "$ROOT_FILE" ]]; then
  echo "check-prompts.sh: missing root prompt: $ROOT_FILE" >&2
  exit 1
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

mapfile -t ALL_MD < <(
  find "$PACK_DIR" -type f -name '*.md' | LC_ALL=C sort | while IFS= read -r f; do
    rel="${f#"$PACK_DIR"/}"
    case "$rel" in
      node_modules/* | */node_modules/* | .git/* | */.git/* | vendor/* | */vendor/* | CHANGELOG.md | */CHANGELOG.md)
        continue
        ;;
      *) printf '%s\n' "$f" ;;
    esac
  done
)

# 1. Pointer resolution across all pack Markdown files
pointers=0
unresolved=0
for f in "${ALL_MD[@]}"; do
  dir="$(dirname "$f")"
  declare -A seen_ptr=()
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    key="${ln}:${target}"
    [[ -n "${seen_ptr[$key]:-}" ]] && continue
    seen_ptr[$key]=1
    pointers=$((pointers + 1))
    if [[ ! -f "$dir/$target" && ! -f "$PACK_DIR/$target" ]]; then
      unresolved=$((unresolved + 1))
      fail "unresolved pointer $f:$ln -> $target"
    fi
  done < <(
    extract_md_links "$f"
    extract_backtick_md_paths "$f"
  )
  unset seen_ptr
done

# 2. Role-partitioned hub-and-spoke and adapter catalog checks (orphans = 0, chains = 0)
declare -A root_targets=()
while IFS=$'\t' read -r _ln target; do
  [[ -z "${target:-}" ]] && continue
  norm="$(normalize_path "$PACK_DIR/$target")"
  if [[ -n "$norm" && -f "$norm" ]]; then
    root_targets[$norm]=1
  fi
done < <(extract_md_links "$ROOT_FILE")

ADAPTERS_README="$PACK_DIR/adapters/README.md"
declare -A adapter_catalog_targets=()
if [[ -f "$ADAPTERS_README" ]]; then
  while IFS=$'\t' read -r _ln target; do
    [[ -z "${target:-}" ]] && continue
    norm="$(normalize_path "$PACK_DIR/adapters/$target")"
    if [[ -n "$norm" && -f "$norm" ]]; then
      adapter_catalog_targets[$norm]=1
    fi
  done < <(extract_md_links "$ADAPTERS_README")
fi

orphans=0
chains=0
adapters=0
for f in "${ALL_MD[@]}"; do
  rel="${f#"$PACK_DIR"/}"
  [[ "$rel" == */* ]] || continue
  norm="$(normalize_path "$f")"

  case "$rel" in
    adapters/README.md)
      continue
      ;;
    adapters/_template.md)
      while IFS=$'\t' read -r ln target; do
        [[ -z "${target:-}" ]] && continue
        chains=$((chains + 1))
        fail "spoke-to-spoke link in $f:$ln -> $target"
      done < <(extract_md_links "$f")
      ;;
    adapters/*)
      if [[ "$rel" == adapters/*/* ]]; then
        fail "nested adapter path not permitted (expected adapters/<slug>.md): $f"
        continue
      fi
      base="${rel#adapters/}"
      if [[ ! "$base" =~ ^[a-z0-9]+(-[a-z0-9]+)*\.md$ ]]; then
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
    *)
      if [[ -z "${root_targets[$norm]:-}" ]]; then
        orphans=$((orphans + 1))
        fail "orphan spoke not linked directly from $ROOT_FILE: $f"
      fi
      while IFS=$'\t' read -r ln target; do
        [[ -z "${target:-}" ]] && continue
        chains=$((chains + 1))
        fail "spoke-to-spoke link in $f:$ln -> $target"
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

if grep -Fq '](adapters/<slug>.md)' "$ROOT_FILE"; then
  fail "$ROOT_FILE must use backticked \`adapters/<slug>.md\` instead of a Markdown link with <...>"
fi

# 3. Line caps and spoke/adapter TOC rule
root_lines="$(wc -l <"$ROOT_FILE" | tr -d '[:space:]')"
if ((root_lines > 150)); then
  fail "$ROOT_FILE exceeds hard 150-line cap ($root_lines lines)"
elif ((root_lines > 120)); then
  notice "$ROOT_FILE exceeds 120-line target ($root_lines lines; hard cap 150)"
fi

for f in "${ALL_MD[@]}"; do
  rel="${f#"$PACK_DIR"/}"
  [[ "$rel" == */* ]] || continue
  lines="$(wc -l <"$f" | tr -d '[:space:]')"
  if ((lines > 500)); then
    fail "spoke exceeds 500-line cap: $f ($lines lines)"
  fi
  if ((lines > 100)); then
    if [[ "$rel" == adapters/* && "$rel" != "adapters/README.md" && "$rel" != "adapters/_template.md" ]]; then
      notice "adapter exceeds 100-line lean target: $f ($lines lines)"
    fi
    toc_status="$(has_toc "$f")"
    if [[ "$toc_status" != "yes" ]]; then
      fail "spoke over 100 lines missing TOC (>=3 anchor links in first 40 lines): $f ($lines lines)"
    fi
  fi
done

# 4. Zero all-caps shouting markers
shouting_re='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS)\b'
for f in "${ALL_MD[@]}"; do
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    fail "all-caps shouting marker in $f:$hit"
  done < <(grep -n -E "$shouting_re" "$f" 2>/dev/null || true)
done

# 5. Vendor-group isolation (core zero-leak + self-only adapter isolation) and host-path guard
declare -A VENDOR_GROUPS=(
  [antigravity]='antigravity|gemini|google'
  [claude-code]='claude|anthropic'
  [codex]='codex|openai|chatgpt'
  [cursor]='cursor'
  [windsurf]='windsurf'
  [copilot]='copilot'
  [host-config]='chezmoi'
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

for f in "${ALL_MD[@]}"; do
  rel="${f#"$PACK_DIR"/}"
  case "$rel" in
    adapters/README.md)
      # Human catalog intentionally lists available harness names.
      ;;
    adapters/_template.md)
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "vendor or tool reference in $f:$hit"
      done < <(grep -n -i -E "$all_vendors_re" "$f" 2>/dev/null || true)
      ;;
    adapters/*.md)
      slug="${rel#adapters/}"
      slug="${slug%.md}"
      other_vendors_re="$(build_vendor_re "$slug")"
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "cross-vendor reference in adapter $f:$hit"
      done < <(grep -n -i -E "$other_vendors_re" "$f" 2>/dev/null || true)
      ;;
    *)
      while IFS= read -r hit; do
        [[ -z "$hit" ]] && continue
        fail "vendor or tool reference in $f:$hit"
      done < <(grep -n -i -E "$all_vendors_re" "$f" 2>/dev/null || true)
      ;;
  esac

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
