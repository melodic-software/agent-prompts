#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
SCRIPT_DIR="$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")"
readonly SCRIPT_DIR
# shellcheck source=lib/check-common.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/lib/check-common.sh"

readonly DEFAULT_PROMPTS_DIR="prompts" VOCAB_DIRNAME="vocabulary" CATALOG_FILENAME="README.md" FLOWS_DIRNAME="flows"
readonly SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$' SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly FLOW_SLICE_LINK_RE='^\.\./([a-z0-9]+(-[a-z0-9]+)*)/([a-z0-9]+(-[a-z0-9]+)*)\.md$'
readonly VOCAB_COMPOUND_RE='(^|-)and(-|$)|(^|-)or(-|$)'
readonly CONJUNCTION_RE='(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)'
readonly SLICE_MAX_LINES=94 FLOW_MAX_LINES=80 MAX_FLOW_STAGE_LINKS=6
readonly SLICE_MAX_GLOSS_CHARS=140
readonly AWK_TABLE_LIB='
  function split_row(line, out,    row, n, i) {
    row = line; sub(/[[:space:]]+$/, "", row); gsub(/\\\|/, "\035", row)
    sub(/^\|/, "", row); sub(/\|$/, "", row); n = split(row, out, "|")
    for (i = 1; i <= n; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i]); gsub(/\035/, "|", out[i]) }
    return n
  }
  function is_sep_row(line) { return line ~ /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ }
'

declare -A VALID_FAMILIES=()
declare -A VALID_SCOPES=()
VALID_FAMILIES_DISPLAY=""
VALID_SCOPES_DISPLAY=""

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
PROMPTS_SET=0
VOCAB_DIR="" VOCAB_DIR_NORM="" VOCAB_README="" VOCAB_FLOWS_DIR="" VOCAB_FLOWS_README=""
domains=0 slices=0 flows=0 presets=0

declare -a DOMAIN_DIRS=() DOMAIN_NAMES=() ALL_SLICE_FILES=() ALL_FLOW_FILES=() FLOW_SLUGS=()
declare -A DOMAIN_DECLARED_SLICES=() DOMAIN_ACTUAL_SLICES=() DOMAIN_DECLARED_TITLE=()
declare -A DOMAIN_NESTED_DIRS=() DOMAIN_SLICE_FILES=()
declare -A LINKED_DOMAIN_READMES=() VOCAB_SLUG_OWNER=() PRESET_OWNER=()
declare -A FLOW_DISK_FILES=() FLOW_INDEX_TITLE=() FLOW_INDEX_LINE=()
declare -A SLICE_IN_DEG=() FLOW_OR_PRESET_REACHED=() MD_LINKS_CACHE=()

usage() {
  cat <<USAGE
Usage: check-vocabulary.sh [prompts-dir] [--prompts-dir <path>]

Validates the 3-hop vocabulary hierarchy under <prompts-dir>/${VOCAB_DIRNAME}/:
  1. Root index (${VOCAB_DIRNAME}/${CATALOG_FILENAME}): 5-col ## Domains (4 Macro Families, title parity, reserves ${FLOWS_DIRNAME}/), ## Guided Flows (links ${FLOWS_DIRNAME}/${CATALOG_FILENAME}), ## Presets, links only <domain>/${CATALOG_FILENAME} or ${FLOWS_DIRNAME}/${CATALOG_FILENAME}, slice count parity, max depth 1.
  2. Guided flows (${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/${CATALOG_FILENAME} + ${FLOWS_DIRNAME}/<slug>.md): 4-col index with 1:1 file parity, non-compound slugs, H1 title/slug parity, zero and/or archetypes, <=${FLOW_MAX_LINES} lines/flow, valid modifier syntax/stages (0-5), 5-col stage tables (0.-5., <=${MAX_FLOW_STAGE_LINKS} base links, ../<domain>/<slug>.md owner parity).
  3. Domain sub-indexes (<domain>/${CATALOG_FILENAME}): sibling-only links, MD001 heading progression, 5-col tables, closed 10-tag Scope enum, SSOT Related slugs (no broken/self links), zero orphans.
  4. Atomic slices (<domain>/<slug>.md): valid non-compound slugs, global uniqueness, <95 lines, MD001, zero and/or H1 titles and H2 headings, H3+ ban, single-trailing-gloss bullet paren hygiene (<=${SLICE_MAX_GLOSS_CHARS} chars, no bare acronym parens), zero cross-file links or duplicate bullets.
  5. Graph hygiene: every slice has in_deg >= 1 and 100% reachability across ${FLOWS_DIRNAME}/*.md union Presets.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

usage_err() {
  echo "check-vocabulary.sh: $*" >&2
  exit "$EXIT_USAGE"
}

check_no_and_or() {
  local label="$1" value="$2" loc="$3"
  if [[ "${value,,}" =~ $CONJUNCTION_RE ]]; then
    fail "forbidden conjunction ('and'/'or') in ${label} '${value}' at ${loc}"
  fi
}

set_prompts_dir() {
  [[ "$PROMPTS_SET" -eq 1 ]] && usage_err "$2"
  PROMPTS_DIR="$1"
  PROMPTS_SET=1
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -h | --help)
        usage
        exit "$EXIT_OK"
        ;;
      --prompts-dir)
        (($# < 2)) && usage_err "$1 requires a path"
        set_prompts_dir "$2" "prompts directory specified more than once"
        shift 2
        ;;
      --*) usage_err "unknown option: $1" ;;
      *)
        set_prompts_dir "$1" "unexpected positional argument: $1"
        shift
        ;;
    esac
  done
  PROMPTS_DIR="${PROMPTS_DIR%/}"
  [[ -d "$PROMPTS_DIR" ]] || usage_err "prompts directory not found: $PROMPTS_DIR"
  PROMPTS_DIR="$(cd -- "$PROMPTS_DIR" && pwd)"
  VOCAB_DIR="$PROMPTS_DIR/$VOCAB_DIRNAME"
  VOCAB_README="$VOCAB_DIR/$CATALOG_FILENAME"
  VOCAB_FLOWS_DIR="$VOCAB_DIR/$FLOWS_DIRNAME"
  VOCAB_FLOWS_README="$VOCAB_FLOWS_DIR/$CATALOG_FILENAME"
}

preload_vocab_md_links() {
  local -a files=()
  local domain domain_readme
  [[ -f "$VOCAB_README" ]] && files+=("$VOCAB_README")
  [[ -f "$VOCAB_FLOWS_README" ]] && files+=("$VOCAB_FLOWS_README")
  files+=("${ALL_FLOW_FILES[@]}")
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    [[ -f "$domain_readme" ]] && files+=("$domain_readme")
  done
  files+=("${ALL_SLICE_FILES[@]}")
  ((${#files[@]} > 0)) || return 0
  local md_links_lib="$SCRIPT_DIR/lib/md-links.awk"
  if [[ ! -r "$md_links_lib" ]]; then
    fail "missing or unreadable markdown link helper: $md_links_lib"
    return 0
  fi
  local scan_out
  if ! scan_out="$(LC_ALL=C awk -v emit_md_links=1 -f "$md_links_lib" "${files[@]}")"; then
    fail "vocabulary markdown link scanner failed ($md_links_lib)"
    return 0
  fi
  [[ -n "$scan_out" ]] || return 0
  local file ln target
  while IFS=$'\034' read -r file ln target; do
    MD_LINKS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n'
  done <<<"$scan_out"
}

validate_vocab_root_files() {
  local f rel domain base
  while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    rel="${f#"$VOCAB_DIR"/}"
    if [[ "$rel" == */* ]]; then
      domain="${rel%%/*}"
      DOMAIN_SLICE_FILES["$domain"]+="${f}"$'\n'
    else
      base="$rel"
      [[ "$base" == "$CATALOG_FILENAME" ]] && continue
      fail "stray markdown file in ${VOCAB_DIRNAME}/ root (expected ${VOCAB_DIRNAME}/<domain>/<slug>.md or ${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/<slug>.md): $f"
    fi
  done < <(find "$VOCAB_DIR" -mindepth 1 -maxdepth 2 -type f -name '*.md' | LC_ALL=C sort)
  while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    rel="${f#"$VOCAB_DIR"/}"
    if [[ "$rel" == */* ]]; then
      domain="${rel%%/*}"
      DOMAIN_NESTED_DIRS["$domain"]+="${f}"$'\n'
    else
      [[ "$rel" == "$FLOWS_DIRNAME" ]] && continue
      DOMAIN_DIRS+=("$f")
    fi
  done < <(find "$VOCAB_DIR" -mindepth 1 -type d | LC_ALL=C sort)
}

scan_flows_dir() {
  local sub_dir ff base slug
  if [[ ! -d "$VOCAB_FLOWS_DIR" ]]; then
    fail "missing guided flows directory: $VOCAB_FLOWS_DIR"
    return 0
  fi
  if [[ -n "${DOMAIN_NESTED_DIRS[$FLOWS_DIRNAME]:-}" ]]; then
    while IFS= read -r sub_dir; do
      [[ -z "$sub_dir" ]] && continue
      fail "nested subdirectory not permitted under ${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/ (max depth 1): $sub_dir"
    done <<<"${DOMAIN_NESTED_DIRS[$FLOWS_DIRNAME]}"
  fi
  [[ -f "$VOCAB_FLOWS_README" ]] || fail "missing guided flows index: $VOCAB_FLOWS_README"
  if [[ -n "${DOMAIN_SLICE_FILES[$FLOWS_DIRNAME]:-}" ]]; then
    while IFS= read -r ff; do
      [[ -z "$ff" ]] && continue
      base="${ff##*/}"
      [[ "$base" == "$CATALOG_FILENAME" ]] && continue
      if [[ ! "$base" =~ $SLUG_MD_RE ]]; then
        fail "invalid guided flow filename (expected lowercase hyphenated <slug>.md): $ff"
        continue
      fi
      slug="${base%.md}"
      if [[ "$slug" =~ $VOCAB_COMPOUND_RE ]]; then
        fail "compound guided flow filename not permitted (without and/or): $ff"
      fi
      ALL_FLOW_FILES+=("$ff")
      FLOW_SLUGS+=("$slug")
      FLOW_DISK_FILES["$slug"]="$ff"
    done <<<"${DOMAIN_SLICE_FILES[$FLOWS_DIRNAME]}"
  fi
}

scan_domain_slices() {
  local domain="$1" sf base slug count=0
  if [[ -n "${DOMAIN_SLICE_FILES[$domain]:-}" ]]; then
    while IFS= read -r sf; do
      [[ -z "$sf" ]] && continue
      base="${sf##*/}"
      [[ "$base" == "$CATALOG_FILENAME" ]] && continue
      count=$((count + 1))
      slices=$((slices + 1))
      ALL_SLICE_FILES+=("$sf")
      if [[ ! "$base" =~ $SLUG_MD_RE ]]; then
        fail "invalid vocabulary filename (expected lowercase hyphenated <slug>.md): $sf"
        continue
      fi
      slug="${base%.md}"
      if [[ "$slug" =~ $VOCAB_COMPOUND_RE ]]; then
        fail "compound vocabulary filename not permitted (split single-concern domains without and/or): $sf"
      fi
      if [[ -n "${VOCAB_SLUG_OWNER[$slug]:-}" ]]; then
        fail "duplicate vocabulary slug '$slug' across domains: ${VOCAB_SLUG_OWNER[$slug]}/${base} and ${domain}/${base}"
      else
        VOCAB_SLUG_OWNER["$slug"]="$domain"
      fi
    done <<<"${DOMAIN_SLICE_FILES[$domain]}"
  fi
  DOMAIN_ACTUAL_SLICES["$domain"]="$count"
}

scan_domains_and_slices() {
  local domain_dir domain sub_dir domain_readme
  for domain_dir in "${DOMAIN_DIRS[@]}"; do
    [[ -z "$domain_dir" ]] && continue
    domain="${domain_dir##*/}"
    if [[ ! "$domain" =~ $SLUG_RE ]]; then
      fail "invalid vocabulary domain directory (expected lowercase slug): $domain_dir"
      continue
    elif [[ "$domain" =~ $VOCAB_COMPOUND_RE ]]; then
      fail "compound vocabulary domain directory not permitted (without and/or): $domain_dir"
    fi
    if [[ -n "${DOMAIN_NESTED_DIRS[$domain]:-}" ]]; then
      while IFS= read -r sub_dir; do
        [[ -z "$sub_dir" ]] && continue
        fail "nested subdirectory not permitted under vocabulary domain (max depth 1): $sub_dir"
      done <<<"${DOMAIN_NESTED_DIRS[$domain]}"
    fi
    domain_readme="$domain_dir/$CATALOG_FILENAME"
    [[ -f "$domain_readme" ]] || fail "missing domain vocabulary index: $domain_readme"
    scan_domain_slices "$domain"
    domains=$((domains + 1))
    DOMAIN_NAMES+=("$domain")
  done
}

parse_root_tables() {
  local kind ln a1 a2 a3 a4 saw_dom_sec=0 saw_dom_row=0 saw_flow_sec=0 saw_flow_link=0
  while IFS=$'\034' read -r kind ln a1 a2 a3 a4; do
    case "$kind" in
      DOM_SEC) saw_dom_sec=1 ;;
      FLOW_SEC) saw_flow_sec=1 ;;
      DOM_HDR) fail "## Domains table header must be '| Domain | Family | Index | Slices | Covers |' in $VOCAB_README:$ln" ;;
      DOM_COLS)
        saw_dom_row=1
        fail "## Domains row must have 5 columns (found $a1) in $VOCAB_README:$ln"
        ;;
      DOM_EMPTY) fail "## Domains row has empty column $a1 in $VOCAB_README:$ln" ;;
      DOM_ROW)
        saw_dom_row=1
        if [[ -z "$a1" ]]; then
          fail "domain row missing <domain>/README.md index link in $VOCAB_README:$ln"
          continue
        fi
        if [[ "$a1" == "$FLOWS_DIRNAME" ]]; then
          fail "reserved directory '${FLOWS_DIRNAME}' cannot be declared as a vocabulary domain in $VOCAB_README:$ln"
          continue
        fi
        if [[ -n "$a2" ]]; then
          check_no_and_or "domain title" "$a2" "$VOCAB_README:$ln"
          DOMAIN_DECLARED_TITLE["$a1"]="$a2"
        fi
        if [[ -n "$a3" ]]; then
          check_no_and_or "Macro Family" "$a3" "$VOCAB_README:$ln"
          if [[ -z "${VALID_FAMILIES[$a3]:-}" ]]; then
            fail "invalid Macro Family '$a3' for domain '$a1' in $VOCAB_README:$ln (allowed: ${VALID_FAMILIES_DISPLAY})"
          fi
        fi
        if [[ "$a4" == "__NONE__" ]]; then
          fail "missing slice count for domain '$a1' in $VOCAB_README:$ln"
        elif [[ ! "$a4" =~ ^[0-9]+$ ]]; then
          fail "invalid slice count '$a4' for domain '$a1' in $VOCAB_README:$ln"
        else
          DOMAIN_DECLARED_SLICES["$a1"]="$a4"
        fi
        ;;
      FLOW_LINK)
        if [[ "$a1" == "${FLOWS_DIRNAME}/${CATALOG_FILENAME}" ]]; then
          saw_flow_link=1
        else
          fail "invalid guided flows link '$a1' in $VOCAB_README:$ln (expected ${FLOWS_DIRNAME}/${CATALOG_FILENAME})"
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk "$AWK_TABLE_LIB"'
      $0 == "## Domains" { sec = "DOM"; sep = 0; printf "DOM_SEC\034%d\034\034\034\034\n", FNR; next }
      $0 == "## Guided Flows" { sec = "FLOW"; sep = 0; printf "FLOW_SEC\034%d\034\034\034\034\n", FNR; next }
      /^## / { sec = ""; sep = 0; next }
      sec == "FLOW" {
        rest = $0
        while (match(rest, /\]\([^)]+\)/)) {
          tgt = substr(rest, RSTART + 2, RLENGTH - 3)
          rest = substr(rest, RSTART + RLENGTH)
          printf "FLOW_LINK\034%d\034%s\034\034\034\n", FNR, tgt
        }
        next
      }
      sec == "" || !/^\|/ { sep = 0; next }
      is_sep_row($0) { sep = 1; next }
      !sep {
        if (sec == "DOM") {
          n = split_row($0, h)
          if (n != 5 || h[1] != "Domain" || h[2] != "Family" || h[3] != "Index" || h[4] != "Slices" || h[5] != "Covers")
            printf "DOM_HDR\034%d\034\034\034\034\n", FNR
        }
        next
      }
      sec == "DOM" {
        n = split_row($0, c)
        if (n != 5) { printf "DOM_COLS\034%d\034%d\034\034\034\n", FNR, n; next }
        for (i = 1; i <= 5; i++) if (c[i] == "") printf "DOM_EMPTY\034%d\034%d\034\034\034\n", FNR, i
        dom = (match(c[3], /\]\(([^)#\/]+)\/README\.md\)/) ? substr(c[3], RSTART + 2, RLENGTH - 13) : "")
        printf "DOM_ROW\034%d\034%s\034%s\034%s\034%s\n", FNR, dom, c[1], c[2], (c[4] == "" ? "__NONE__" : c[4])
      }
    ' "$VOCAB_README"
  )
  if ((saw_dom_sec == 0)); then
    fail "missing ## Domains section in $VOCAB_README"
  elif ((saw_dom_row == 0)); then
    fail "missing or empty ## Domains table in $VOCAB_README"
  fi
  if ((saw_flow_sec == 0)); then
    fail "missing ## Guided Flows section in $VOCAB_README"
  elif ((saw_flow_link == 0)); then
    fail "missing ${FLOWS_DIRNAME}/${CATALOG_FILENAME} link in ## Guided Flows section of $VOCAB_README"
  fi
}

validate_presets_table() {
  local readme="$1" required="$2"
  local kind ln val pkey saw_sec=0 saw_row=0
  while IFS=$'\034' read -r kind ln val; do
    case "$kind" in
      SEC) saw_sec=1 ;;
      ROW)
        saw_row=1
        presets=$((presets + 1))
        if [[ -z "$val" ]]; then
          fail "preset row missing Preset name in $readme:$ln"
          continue
        fi
        pkey="${val,,}"
        if [[ -n "${PRESET_OWNER[$pkey]:-}" ]]; then
          fail "duplicate vocabulary preset '$val' in $readme:$ln (already defined in ${PRESET_OWNER[$pkey]})"
        else
          PRESET_OWNER["$pkey"]="$readme:$ln"
        fi
        ;;
      EMPTY) fail "preset row missing vocabulary slugs in $readme:$ln" ;;
      SLUG)
        if [[ -z "${VOCAB_SLUG_OWNER[$val]:-}" ]]; then
          fail "unknown vocabulary preset slug '$val' in $readme:$ln"
        else
          FLOW_OR_PRESET_REACHED["$val"]=1
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk "$AWK_TABLE_LIB"'
      $0 == "## Presets" { in_sec = 1; sep = 0; preset_col = 0; vocab_col = 0; printf "SEC\034%d\034\n", FNR; next }
      in_sec && /^## / { exit }
      !in_sec || !/^\|/ { sep = 0; next }
      is_sep_row($0) { sep = 1; next }
      !sep {
        n = split_row($0, h)
        for (i = 1; i <= n; i++) {
          if (h[i] == "Preset") preset_col = i
          if (h[i] == "Vocabularies") vocab_col = i
        }
        if (preset_col == 0) preset_col = 1
        if (vocab_col == 0) vocab_col = (n >= 3 ? 2 : n)
        next
      }
      {
        n = split_row($0, cols)
        printf "ROW\034%d\034%s\n", FNR, (preset_col <= n ? cols[preset_col] : "")
        c = (vocab_col <= n ? cols[vocab_col] : ""); found = 0
        while (match(c, /`[^`]+`/)) {
          printf "SLUG\034%d\034%s\n", FNR, substr(c, RSTART + 1, RLENGTH - 2)
          c = substr(c, RSTART + RLENGTH); found = 1
        }
        if (!found) printf "EMPTY\034%d\034\n", FNR
      }
    ' "$readme"
  )
  if ((saw_row == 0)); then
    if ((required == 1)); then
      fail "missing or empty ## Presets table in $readme"
    elif ((saw_sec == 1)); then
      fail "empty ## Presets table in $readme"
    fi
  fi
}

validate_root_index_links() {
  local ln target sub_rel dom
  [[ -n "${MD_LINKS_CACHE[$VOCAB_README]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    if [[ "$target" == /* ]]; then
      fail_chain "vocabulary index link must be relative inside ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} in $VOCAB_README:$ln -> $target"
      continue
    fi
    normalize_path_var "$VOCAB_DIR/$target"
    sub_rel=""
    if [[ "$REPLY" == "$VOCAB_DIR_NORM/"* ]]; then
      sub_rel="${REPLY#"$VOCAB_DIR_NORM"/}"
    fi
    if [[ "$sub_rel" == "${FLOWS_DIRNAME}/${CATALOG_FILENAME}" ]]; then
      [[ -f "$REPLY" ]] || fail "unresolved guided flows index link in $VOCAB_README:$ln -> $target"
      continue
    fi
    dom="${sub_rel%/*}"
    if [[ "$sub_rel" != */"$CATALOG_FILENAME" || "$dom" == */* ]]; then
      fail_chain "vocabulary index link outside ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} or ${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/${CATALOG_FILENAME} in $VOCAB_README:$ln -> $target"
      continue
    fi
    if [[ ! "$dom" =~ $SLUG_RE ]]; then
      fail "invalid vocabulary domain slug '$dom' in $VOCAB_README:$ln -> $target"
    elif [[ "$dom" =~ $VOCAB_COMPOUND_RE ]]; then
      fail "compound vocabulary domain slug '$dom' not permitted in $VOCAB_README:$ln -> $target"
    fi
    if [[ -f "$REPLY" ]]; then
      LINKED_DOMAIN_READMES["$REPLY"]=1
    else
      fail "unresolved vocabulary domain index link in $VOCAB_README:$ln -> $target"
    fi
  done <<<"${MD_LINKS_CACHE[$VOCAB_README]}"
}

validate_root_index() {
  [[ -f "$VOCAB_README" ]] || return 0
  parse_root_tables
  validate_root_index_links
  local domain domain_readme actual declared
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    if [[ -f "$domain_readme" ]]; then
      if [[ -z "${LINKED_DOMAIN_READMES["$VOCAB_DIR_NORM/$domain/$CATALOG_FILENAME"]:-}" ]]; then
        fail_orphan "orphan domain index not linked from $VOCAB_README: $domain_readme"
      fi
    fi
    if [[ -n "${DOMAIN_DECLARED_SLICES[$domain]:-}" ]]; then
      declared="${DOMAIN_DECLARED_SLICES[$domain]}"
      actual="${DOMAIN_ACTUAL_SLICES[$domain]:-0}"
      if ((actual != 10#$declared)); then
        fail "domain '$domain' slice count mismatch in $VOCAB_README (declared $declared, found $actual)"
      fi
    else
      fail "domain '$domain' missing declared slice count in ## Domains table of $VOCAB_README"
    fi
  done
  validate_presets_table "$VOCAB_README" 1
}

validate_flow_slice_link() {
  local flow_file="$1" ln="$2" text="$3" target="$4" link_dom link_slug owner
  if [[ ! "$target" =~ $FLOW_SLICE_LINK_RE ]]; then
    fail "invalid slice link path '$target' in $flow_file:$ln (expected ../<domain>/<slug>.md)"
    return 0
  fi
  link_dom="${BASH_REMATCH[1]}"
  link_slug="${BASH_REMATCH[3]}"
  if [[ "$text" != "$link_slug" ]]; then
    fail "slice link label '$text' does not match slug '$link_slug' in $flow_file:$ln -> $target"
  fi
  owner="${VOCAB_SLUG_OWNER[$link_slug]:-}"
  if [[ -z "$owner" ]]; then
    fail "unknown vocabulary slice '$link_slug' in $flow_file:$ln -> $target"
  elif [[ "$owner" != "$link_dom" ]]; then
    fail "wrong domain folder for slice '$link_slug' in $flow_file:$ln -> $target (actual folder: ../${owner}/${link_slug}.md)"
  elif [[ -f "$VOCAB_DIR/$link_dom/$link_slug.md" ]]; then
    FLOW_OR_PRESET_REACHED["$link_slug"]=1
  else
    fail "unresolved slice link in $flow_file:$ln -> $target"
  fi
}

validate_flows_index() {
  [[ -f "$VOCAB_FLOWS_README" ]] || return 0
  local ln target sub_rel flows_dir_norm="$VOCAB_DIR_NORM/$FLOWS_DIRNAME"
  if [[ -n "${MD_LINKS_CACHE[$VOCAB_FLOWS_README]:-}" ]]; then
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      if [[ "$target" == /* ]]; then
        fail_chain "guided flows index link must be relative inside ${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/<slug>.md in $VOCAB_FLOWS_README:$ln -> $target"
        continue
      fi
      normalize_path_var "$VOCAB_FLOWS_DIR/$target"
      sub_rel=""
      if [[ "$REPLY" == "$flows_dir_norm/"* ]]; then sub_rel="${REPLY#"$flows_dir_norm"/}"; fi
      if [[ -z "$sub_rel" || "$sub_rel" == */* || "$sub_rel" == "$CATALOG_FILENAME" ]]; then
        fail_chain "guided flows index link outside ${VOCAB_DIRNAME}/${FLOWS_DIRNAME}/<slug>.md in $VOCAB_FLOWS_README:$ln -> $target"
      elif [[ ! -f "$REPLY" ]]; then
        fail "unresolved guided flow link in $VOCAB_FLOWS_README:$ln -> $target"
      fi
    done <<<"${MD_LINKS_CACHE[$VOCAB_FLOWS_README]}"
  fi

  local idx_scanner="$SCRIPT_DIR/lib/scan-vocab-flows-index.awk"
  if [[ ! -r "$idx_scanner" ]]; then
    fail "missing or unreadable flows index scanner helper: $idx_scanner"
    return 0
  fi
  local idx_out
  if ! idx_out="$(LC_ALL=C awk -f "$idx_scanner" "$VOCAB_FLOWS_README")"; then
    fail "guided flows index scanner failed ($idx_scanner)"
    return 0
  fi
  local kind a1 a2 a3 saw_row=0
  while IFS=$'\034' read -r kind ln a1 a2 a3; do
    [[ -z "$kind" ]] && continue
    case "$kind" in
      NO_H1) fail "missing # H1 title in $VOCAB_FLOWS_README" ;;
      H1) check_no_and_or "guided flows index H1 title" "$a1" "$VOCAB_FLOWS_README:$ln" ;;
      MD001) fail "heading level skip (MD001: H${a1} to H${a2}) in $VOCAB_FLOWS_README:$ln" ;;
      HDR) fail "guided flows index table header must be '| Archetype | File | Stages | Best For |' in $VOCAB_FLOWS_README:$ln" ;;
      COLS)
        saw_row=1
        fail "guided flows index row must have 4 columns (found $a1) in $VOCAB_FLOWS_README:$ln"
        ;;
      EMPTY) fail "guided flows index row has empty column $a1 in $VOCAB_FLOWS_README:$ln" ;;
      BAD_LINK)
        saw_row=1
        fail "guided flow row missing valid [<slug>.md](<slug>.md) link in $VOCAB_FLOWS_README:$ln"
        ;;
      BAD_STAGES)
        saw_row=1
        fail "guided flow row Stages must be '6' (found '$a1') in $VOCAB_FLOWS_README:$ln"
        ;;
      ROW)
        saw_row=1
        [[ -n "$a1" ]] && check_no_and_or "guided flow archetype" "$a1" "$VOCAB_FLOWS_README:$ln"
        if [[ ! "$a2" =~ $SLUG_RE ]]; then
          fail "invalid guided flow slug '$a2' in $VOCAB_FLOWS_README:$ln"
        elif [[ "$a2" =~ $VOCAB_COMPOUND_RE ]]; then
          fail "compound guided flow slug '$a2' not permitted in $VOCAB_FLOWS_README:$ln"
        elif [[ -n "${FLOW_INDEX_TITLE[$a2]:-}" ]]; then
          fail "duplicate guided flow '${a2}.md' in $VOCAB_FLOWS_README:$ln (already listed at line ${FLOW_INDEX_LINE[$a2]})"
        else
          FLOW_INDEX_TITLE["$a2"]="$a1"
          FLOW_INDEX_LINE["$a2"]="$ln"
        fi
        ;;
      *) ;;
    esac
  done <<<"$idx_out"
  if ((saw_row == 0)); then
    fail "missing or empty guided flows table in $VOCAB_FLOWS_README"
  fi

  local slug
  local -a idx_slugs=()
  if ((${#FLOW_INDEX_TITLE[@]} > 0)); then
    mapfile -t idx_slugs < <(printf '%s\n' "${!FLOW_INDEX_TITLE[@]}" | LC_ALL=C sort)
    for slug in "${idx_slugs[@]}"; do
      if [[ -z "${FLOW_DISK_FILES[$slug]:-}" ]]; then
        fail "guided flow '${slug}.md' listed in $VOCAB_FLOWS_README:${FLOW_INDEX_LINE[$slug]} not found on disk"
      fi
    done
  fi
  for slug in "${FLOW_SLUGS[@]}"; do
    if [[ -z "${FLOW_INDEX_TITLE[$slug]:-}" ]]; then
      fail_orphan "orphan guided flow not listed in $VOCAB_FLOWS_README: ${FLOW_DISK_FILES[$slug]}"
    fi
  done
}

validate_single_flow_file() {
  local flow_file="$1" slug="$2" fln ftarget lines
  [[ -s "$flow_file" ]] || fail "empty guided flow file: $flow_file"
  lines="$(wc -l <"$flow_file")"
  if ((lines > FLOW_MAX_LINES)); then
    fail "guided flow exceeds ${FLOW_MAX_LINES}-line cap ($lines lines): $flow_file"
  fi
  if [[ -n "${MD_LINKS_CACHE[$flow_file]:-}" ]]; then
    while IFS=$'\t' read -r fln ftarget; do
      [[ -z "${ftarget:-}" ]] && continue
      if [[ "$ftarget" == /* ]]; then
        fail_chain "guided flow link must be relative inside ${VOCAB_DIRNAME}/ in $flow_file:$fln -> $ftarget"
        continue
      fi
      normalize_path_var "$VOCAB_FLOWS_DIR/$ftarget"
      if [[ "$REPLY" != "$VOCAB_DIR_NORM/"* ]]; then
        fail_chain "guided flow link outside ${VOCAB_DIRNAME}/ in $flow_file:$fln -> $ftarget"
      fi
    done <<<"${MD_LINKS_CACHE[$flow_file]}"
  fi

  local flow_scanner="$SCRIPT_DIR/lib/scan-vocab-flow.awk"
  if [[ ! -r "$flow_scanner" ]]; then
    fail "missing or unreadable flow scanner helper: $flow_scanner"
    return 0
  fi
  local flow_out
  if ! flow_out="$(LC_ALL=C awk -v max_links="$MAX_FLOW_STAGE_LINKS" -f "$flow_scanner" "$flow_file")"; then
    fail "guided flow scanner failed ($flow_scanner)"
    return 0
  fi
  local kind ln a1 a2 a3
  while IFS=$'\034' read -r kind ln a1 a2 a3; do
    [[ -z "$kind" ]] && continue
    case "$kind" in
      NO_H1) fail "missing # H1 title in guided flow: $flow_file" ;;
      DUP_H1) fail "duplicate # H1 heading '$a1' in guided flow $flow_file:$ln" ;;
      MD001) fail "heading level skip (MD001: H${a1} to H${a2}) in $flow_file:$ln" ;;
      H1)
        check_no_and_or "guided flow H1 title" "$a1" "$flow_file:$ln"
        if [[ "$a2" != "$slug" ]]; then
          fail "guided flow H1 '$a1' anchor '#$a2' does not match filename '${slug}.md' in $flow_file:$ln"
        fi
        if [[ -n "${FLOW_INDEX_TITLE[$slug]:-}" && "${FLOW_INDEX_TITLE[$slug]}" != "$a1" ]]; then
          fail "guided flow '$slug' title mismatch: $VOCAB_FLOWS_README has '${FLOW_INDEX_TITLE[$slug]}' but $flow_file:$ln has '# $a1'"
        fi
        ;;
      ARCH_STAGES) fail "guided flow '$a1' must have exactly 6 stages (0.-5., found $a2) in $flow_file:$ln" ;;
      MOD_FMT) fail "malformed modifier line in guided flow '$a1' at $flow_file:$ln (expected: - **Modifier \`<Label>\` (Stages <csv>):** [slug](../domain/slug.md), ...)" ;;
      MOD_STAGE) fail "invalid modifier stage '$a2' for Modifier '$a1' in $flow_file:$ln (expected unique integers 0-5)" ;;
      MOD_NO_LINKS) fail "modifier '$a1' missing [slug](../domain/slug.md) links in $flow_file:$ln" ;;
      MOD_STRAY) fail "modifier '$a1' contains stray unlinked text '$a2' in $flow_file:$ln" ;;
      TBL_HDR) fail "stage table header in '$a1' must be '| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |' at $flow_file:$ln" ;;
      TBL_DUP) fail "duplicate stage table in guided flow '$a1' at $flow_file:$ln" ;;
      TBL_COLS) fail "stage table row in '$a1' must have 5 columns (found $a2) in $flow_file:$ln" ;;
      TBL_EMPTY) fail "stage table row in '$a1' has empty column $a2 in $flow_file:$ln" ;;
      STAGE_NUM) fail "stage row in '$a1' missing leading stage number '0.'-'5.' (found '$a2') in $flow_file:$ln" ;;
      STAGE_ORDER) fail "out-of-order stage number '$a2' in '$a1' (expected '$a3') in $flow_file:$ln" ;;
      STAGE_NO_LINKS) fail "stage $a2 in '$a1' missing [slug](../domain/slug.md) links in $flow_file:$ln" ;;
      STAGE_TOO_MANY) fail "stage $a2 in '$a1' exceeds max ${MAX_FLOW_STAGE_LINKS} base links (found $a3) in $flow_file:$ln" ;;
      STAGE_DUP_LINK) fail "duplicate slice link '$a2' in stage of '$a1' at $flow_file:$ln" ;;
      STAGE_STRAY) fail "stage vocabularies in '$a1' contains stray token outside [slug](../domain/slug.md) in $flow_file:$ln" ;;
      LINK) validate_flow_slice_link "$flow_file" "$ln" "$a1" "$a2" ;;
      *) ;;
    esac
  done <<<"$flow_out"
  flows=$((flows + 1))
}

validate_flows() {
  [[ -d "$VOCAB_FLOWS_DIR" ]] || return 0
  validate_flows_index
  local slug
  for slug in "${FLOW_SLUGS[@]}"; do
    validate_single_flow_file "${FLOW_DISK_FILES[$slug]}" "$slug"
  done
  if ((flows == 0)); then
    fail "no guided flow files found in $VOCAB_FLOWS_DIR"
  fi
}

validate_domain_links() {
  local domain="$1" domain_readme="$2" ln target sub_rel
  local domain_dir="$VOCAB_DIR/$domain" domain_dir_norm="$VOCAB_DIR_NORM/$domain"
  [[ -n "${MD_LINKS_CACHE[$domain_readme]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    if [[ "$target" == /* ]]; then
      fail_chain "domain index link must be relative inside ${VOCAB_DIRNAME}/${domain}/<slug>.md in $domain_readme:$ln -> $target"
      continue
    fi
    normalize_path_var "$domain_dir/$target"
    sub_rel=""
    if [[ "$REPLY" == "$domain_dir_norm/"* ]]; then sub_rel="${REPLY#"$domain_dir_norm"/}"; fi
    if [[ -z "$sub_rel" || "$sub_rel" == */* || "$sub_rel" == "$CATALOG_FILENAME" ]]; then
      fail_chain "domain index link outside ${VOCAB_DIRNAME}/${domain}/<slug>.md in $domain_readme:$ln -> $target"
    elif [[ ! -f "$REPLY" ]]; then
      fail "unresolved vocabulary slice link in $domain_readme:$ln -> $target"
    fi
  done <<<"${MD_LINKS_CACHE[$domain_readme]}"
}

validate_domain_subindexes() {
  local domain domain_readme
  local -a domain_readmes=()
  local -A readme_to_domain=() table_targets=()
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    [[ -f "$domain_readme" ]] || continue
    validate_domain_links "$domain" "$domain_readme"
    domain_readmes+=("$domain_readme")
    readme_to_domain["$domain_readme"]="$domain"
  done
  ((${#domain_readmes[@]} > 0)) || return 0
  local scanner="$SCRIPT_DIR/lib/scan-vocab-domain.awk"
  if [[ ! -r "$scanner" ]]; then
    fail "missing or unreadable domain scanner helper: $scanner"
    return 0
  fi
  local scan_out
  if ! scan_out="$(LC_ALL=C awk -f "$scanner" "${domain_readmes[@]}")"; then
    fail "vocabulary domain scanner failed ($scanner)"
    return 0
  fi
  local kind rfile ln arg1 arg2 domain_dir domain_dir_norm row_slug pkey
  if [[ -n "$scan_out" ]]; then
    while IFS=$'\034' read -r kind rfile ln arg1 arg2; do
      domain="${readme_to_domain[$rfile]}"
      domain_dir="$VOCAB_DIR/$domain"
      domain_dir_norm="$VOCAB_DIR_NORM/$domain"
      case "$kind" in
        NO_H1) fail "missing # H1 title in $rfile" ;;
        H1)
          check_no_and_or "domain H1 title" "$arg1" "$rfile:$ln"
          if [[ -n "${DOMAIN_DECLARED_TITLE[$domain]:-}" && "${DOMAIN_DECLARED_TITLE[$domain]}" != "$arg1" ]]; then
            fail "domain '$domain' title mismatch: $VOCAB_README has '${DOMAIN_DECLARED_TITLE[$domain]}' but $rfile:$ln has '# $arg1'"
          fi
          ;;
        MD001) fail "heading level skip (MD001: H${arg1} to H${arg2}, H2 required before H3) in $rfile:$ln" ;;
        H3) check_no_and_or "domain sub-group heading" "$arg1" "$rfile:$ln" ;;
        BAD_COLS) fail "slice table row must have 5 columns (found $arg1) in $rfile:$ln" ;;
        EMPTY_CELL) fail "slice table row has empty column $arg1 in $rfile:$ln" ;;
        ROW_TITLE) check_no_and_or "slice Title" "$arg1" "$rfile:$ln" ;;
        MISSING_LINK) fail "slice table row missing markdown link in File column in $rfile:$ln" ;;
        ROW_FILE)
          if [[ "$arg1" == /* ]]; then
            fail "slice table File link must be relative in $rfile:$ln -> $arg1"
          else
            normalize_path_var "$domain_dir/$arg1"
            if [[ "$REPLY" == "$domain_dir_norm/"* && -f "$REPLY" ]]; then table_targets["$domain|$REPLY"]=1; fi
          fi
          ;;
        SCOPE_EMPTY) fail "empty Scope token in $rfile:$ln" ;;
        SCOPE_DUP) fail "duplicate Scope tag '$arg1' in $rfile:$ln" ;;
        SCOPE_TOK)
          if [[ -z "${VALID_SCOPES[$arg1]:-}" ]]; then
            fail "unknown Scope tag '$arg1' in $rfile:$ln (allowed: ${VALID_SCOPES_DISPLAY})"
          fi
          ;;
        REL_EMPTY) fail "slice table Related column missing backticked slugs in $rfile:$ln" ;;
        REL)
          row_slug="${arg1##*/}"
          row_slug="${row_slug%.md}"
          if [[ "$arg2" == "$row_slug" ]]; then
            fail "self-referential Related slug '$arg2' in $rfile:$ln"
          elif [[ -z "${VOCAB_SLUG_OWNER[$arg2]:-}" ]]; then
            fail "unknown Related vocabulary slug '$arg2' in $rfile:$ln"
          else
            SLICE_IN_DEG["$arg2"]=$((${SLICE_IN_DEG[$arg2]:-0} + 1))
          fi
          ;;
        PRESET_ROW)
          presets=$((presets + 1))
          if [[ -z "$arg1" ]]; then
            fail "preset row missing Preset name in $rfile:$ln"
            continue
          fi
          pkey="${arg1,,}"
          if [[ -n "${PRESET_OWNER[$pkey]:-}" ]]; then
            fail "duplicate vocabulary preset '$arg1' in $rfile:$ln (already defined in ${PRESET_OWNER[$pkey]})"
          else
            PRESET_OWNER["$pkey"]="$rfile:$ln"
          fi
          ;;
        PRESET_EMPTY) fail "preset row missing vocabulary slugs in $rfile:$ln" ;;
        PRESET_SLUG)
          if [[ -z "${VOCAB_SLUG_OWNER[$arg1]:-}" ]]; then
            fail "unknown vocabulary preset slug '$arg1' in $rfile:$ln"
          else
            FLOW_OR_PRESET_REACHED["$arg1"]=1
          fi
          ;;
        PRESET_EMPTY_SEC) fail "empty ## Presets table in $rfile" ;;
        *) ;;
      esac
    done <<<"$scan_out"
  fi
  local sf
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    [[ -f "$domain_readme" && -n "${DOMAIN_SLICE_FILES[$domain]:-}" ]] || continue
    while IFS= read -r sf; do
      [[ -z "$sf" || "${sf##*/}" == "$CATALOG_FILENAME" ]] && continue
      normalize_path_var "$sf"
      if [[ -z "$REPLY" || -z "${table_targets["$domain|$REPLY"]:-}" ]]; then
        fail_orphan "orphan vocabulary slice not linked from $domain_readme: $sf"
      fi
    done <<<"${DOMAIN_SLICE_FILES[$domain]}"
  done
}

validate_slice_links_and_content() {
  local sf ln target
  for sf in "${ALL_SLICE_FILES[@]}"; do
    [[ -s "$sf" ]] || fail "empty vocabulary slice: $sf"
    [[ -n "${MD_LINKS_CACHE[$sf]:-}" ]] || continue
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      fail_chain "spoke-to-spoke link in $sf:$ln -> $target"
    done <<<"${MD_LINKS_CACHE[$sf]}"
  done
  ((${#ALL_SLICE_FILES[@]} > 0)) || return 0
  local scanner="$SCRIPT_DIR/lib/scan-vocab-slice.awk"
  if [[ ! -r "$scanner" ]]; then
    fail "missing or unreadable slice scanner helper: $scanner"
    return 0
  fi
  local scan_out
  if ! scan_out="$(LC_ALL=C awk -v max_lines="$SLICE_MAX_LINES" -v max_gloss_chars="$SLICE_MAX_GLOSS_CHARS" -f "$scanner" "${ALL_SLICE_FILES[@]}")"; then
    fail "vocabulary slice scanner failed ($scanner)"
    return 0
  fi
  [[ -n "$scan_out" ]] || return 0
  local kind f a1 a2 a3 a4
  while IFS=$'\034' read -r kind f a1 a2 a3 a4; do
    case "$kind" in
      LINES) fail "vocabulary slice exceeds < 95-line cap ($a1 lines): $f" ;;
      NO_H1) fail "missing # H1 title in vocabulary slice: $f" ;;
      SLICE_H1) check_no_and_or "slice H1 title" "$a2" "$f:$a1" ;;
      SLICE_H2) check_no_and_or "slice H2 heading" "$a2" "$f:$a1" ;;
      SLICE_H3) fail "subheading level H3+ not permitted inside vocabulary slice (H${a2} '${a3}'): $f:$a1" ;;
      SLICE_MD001) fail "heading level skip (MD001: H${a2} to H${a3}, H2 required before H3) in $f:$a1" ;;
      DUP_BULLET) fail "duplicate vocabulary bullet in $f:$a1 (also in $a2:$a3): $a4" ;;
      BULLET_BACKTICK) fail "unclosed backtick in vocabulary bullet at $f:$a1: $a2" ;;
      BULLET_PAREN_NESTED) fail "nested or unbalanced parentheses in vocabulary bullet at $f:$a1: $a2" ;;
      BULLET_PAREN_MULTI) fail "multiple parenthetical groups ($a2) in vocabulary bullet (at most 1 trailing gloss allowed) at $f:$a1: $a3" ;;
      BULLET_PAREN_MID) fail "parenthetical group must be a single non-empty trailing gloss preceded by whitespace at $f:$a1: $a2" ;;
      BULLET_GLOSS_LEN) fail "trailing gloss exceeds ${SLICE_MAX_GLOSS_CHARS}-char cap ($a2 chars) in $f:$a1: $a3" ;;
      BULLET_GLOSS_ACRONYM) fail "bare trailing acronym paren '($a2)' not permitted (use inline 'Term / $a2') in $f:$a1: $a3" ;;
      *) ;;
    esac
  done <<<"$scan_out"
}

validate_graph_and_reachability() {
  ((${#VOCAB_SLUG_OWNER[@]} > 0)) || return 0
  local slug owner
  local -a sorted_slugs=()
  mapfile -t sorted_slugs < <(printf '%s\n' "${!VOCAB_SLUG_OWNER[@]}" | LC_ALL=C sort)
  for slug in "${sorted_slugs[@]}"; do
    owner="${VOCAB_SLUG_OWNER[$slug]}"
    if ((${SLICE_IN_DEG[$slug]:-0} < 1)); then
      fail "isolated vocabulary slice '$slug' (${owner}/${slug}.md) has in_deg=0 (not referenced in Related by any other slice)"
    fi
    if [[ -z "${FLOW_OR_PRESET_REACHED[$slug]:-}" ]]; then
      fail "unreachable vocabulary slice '$slug' (${owner}/${slug}.md): not listed in ${FLOWS_DIRNAME}/*.md or any ## Presets table"
    fi
  done
}

print_summary() {
  # shellcheck disable=SC2154  # outside-limit: counters are initialized in sourced lib/check-common.sh, which standalone shellcheck cannot follow: https://www.shellcheck.net/wiki/SC2154
  printf 'vocab-summary\tdomains=%s\tslices=%s\tflows=%s\tpresets=%s\torphans=%s\tchains=%s\tfailures=%s\n' \
    "$domains" "$slices" "$flows" "$presets" "$orphans" "$chains" "$failures"
}

main() {
  parse_args "$@"
  load_taxonomy_set "$PROMPTS_DIR" vocab_families VALID_FAMILIES VALID_FAMILIES_DISPLAY
  load_taxonomy_set "$PROMPTS_DIR" vocab_scopes VALID_SCOPES VALID_SCOPES_DISPLAY
  if [[ ! -d "$VOCAB_DIR" ]]; then
    fail "missing vocabulary directory: $VOCAB_DIR"
    print_summary
    exit "$EXIT_FAIL"
  fi
  normalize_path_var "$VOCAB_DIR"
  VOCAB_DIR_NORM="$REPLY"
  [[ -f "$VOCAB_README" ]] || fail "missing vocabulary catalog: $VOCAB_README"
  validate_vocab_root_files
  scan_flows_dir
  scan_domains_and_slices
  preload_vocab_md_links
  validate_root_index
  validate_flows
  validate_domain_subindexes
  validate_slice_links_and_content
  validate_graph_and_reachability
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
