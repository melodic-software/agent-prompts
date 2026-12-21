#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
readonly DEFAULT_PROMPTS_DIR="prompts" VOCAB_DIRNAME="vocabulary" CATALOG_FILENAME="README.md"
readonly SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
readonly SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly VOCAB_COMPOUND_RE='(^|-)and(-|$)|(^|-)or(-|$)'

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
PROMPTS_SET=0
VOCAB_DIR="" VOCAB_DIR_NORM="" VOCAB_README=""
domains=0 slices=0 presets=0 orphans=0 chains=0 failures=0

declare -a DOMAIN_DIRS=() DOMAIN_NAMES=() ALL_SLICE_FILES=()
declare -A DOMAIN_DECLARED_SLICES=() DOMAIN_ACTUAL_SLICES=()
declare -A LINKED_DOMAIN_READMES=() VOCAB_SLUG_OWNER=() PRESET_OWNER=()
declare -A MD_LINKS_CACHE=()

usage() {
  cat <<USAGE
Usage: check-vocabulary.sh [prompts-dir] [--prompts-dir <path>]

Validates the 3-hop vocabulary hierarchy under <prompts-dir>/${VOCAB_DIRNAME}/:
  1. Root index (${VOCAB_DIRNAME}/${CATALOG_FILENAME}): ## Domains, ## Presets, links only <domain>/${CATALOG_FILENAME}, no stray root .md files, slice count parity, max depth 1.
  2. Domain sub-indexes (<domain>/${CATALOG_FILENAME}): sibling-only links, 5-column metadata tables, SSOT Related slug validation (no broken/self links), zero orphans.
  3. Atomic slices (<domain>/<slug>.md): valid non-compound slugs, global slug uniqueness, zero cross-file .md links, zero cross-file duplicate bullets.
  4. Presets tables (required in root, optional in domain sub-indexes): unique names, non-empty valid slugs, escaped pipe safety.

Exit: ${EXIT_OK} on pass, ${EXIT_FAIL} on validation failure, ${EXIT_USAGE} on usage error.
USAGE
}

usage_err() {
  echo "check-vocabulary.sh: $*" >&2
  exit "$EXIT_USAGE"
}

fail() {
  echo "FAIL: $*" >&2
  failures=$((failures + 1))
}

fail_orphan() {
  orphans=$((orphans + 1))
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
}

preload_vocab_md_links() {
  local -a files=()
  local domain domain_readme
  [[ -f "$VOCAB_README" ]] && files+=("$VOCAB_README")
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    [[ -f "$domain_readme" ]] && files+=("$domain_readme")
  done
  files+=("${ALL_SLICE_FILES[@]}")
  ((${#files[@]} > 0)) || return 0
  local file ln target
  # shellcheck disable=SC2016  # awk program uses literal $0
  while IFS=$'\034' read -r file ln target; do
    [[ -z "${file:-}" ]] && continue
    MD_LINKS_CACHE[$file]+="${ln}"$'\t'"${target}"$'\n'
  done < <(
    LC_ALL=C awk '
      {
        s = $0
        while (match(s, /\]\([^)#][^)]*\)/)) {
          t = substr(s, RSTART + 2, RLENGTH - 3)
          s = substr(s, RSTART + RLENGTH)
          sub(/#.*/, "", t)
          if (t !~ /^(http:\/\/|https:\/\/|mailto:)/ && t !~ /<.*>/ && t ~ /\.md$/) {
            printf "%s\034%d\034%s\n", FILENAME, FNR, t
          }
        }
      }
    ' "${files[@]}"
  )
}

validate_vocab_root_files() {
  local f base
  while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    base="${f##*/}"
    [[ "$base" == "$CATALOG_FILENAME" ]] && continue
    fail "stray markdown file in ${VOCAB_DIRNAME}/ root (expected ${VOCAB_DIRNAME}/<domain>/<slug>.md): $f"
  done < <(find "$VOCAB_DIR" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
  mapfile -t DOMAIN_DIRS < <(find "$VOCAB_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
}

scan_domain_slices() {
  local domain_dir="$1" domain="$2"
  local sf base slug count=0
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
  done < <(find "$domain_dir" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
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
    while IFS= read -r sub_dir; do
      [[ -z "$sub_dir" ]] && continue
      fail "nested subdirectory not permitted under vocabulary domain (max depth 1): $sub_dir"
    done < <(find "$domain_dir" -mindepth 1 -type d | LC_ALL=C sort)
    domain_readme="$domain_dir/$CATALOG_FILENAME"
    if [[ ! -f "$domain_readme" ]]; then
      fail "missing domain vocabulary index: $domain_readme"
    fi
    scan_domain_slices "$domain_dir" "$domain"
    domains=$((domains + 1))
    DOMAIN_NAMES+=("$domain")
  done
}

parse_root_domains_table() {
  local ln dom slice_str saw_row=0
  # shellcheck disable=SC2016  # awk program uses literal $0
  while IFS=$'\034' read -r ln dom slice_str; do
    [[ -z "${ln:-}" ]] && continue
    saw_row=1
    if [[ -z "$dom" ]]; then
      fail "domain row missing <domain>/README.md index link in $VOCAB_README:$ln"
      continue
    fi
    if [[ "$slice_str" == "__NONE__" ]]; then
      fail "missing slice count for domain '$dom' in $VOCAB_README:$ln"
    elif [[ ! "$slice_str" =~ ^[0-9]+$ ]]; then
      fail "invalid slice count '$slice_str' for domain '$dom' in $VOCAB_README:$ln"
    else
      DOMAIN_DECLARED_SLICES["$dom"]="$slice_str"
    fi
  done < <(
    LC_ALL=C awk '
      $0 == "## Domains" { in_sec = 1; sep = 0; idx_col = 0; slice_col = 0; next }
      in_sec && /^## / { exit }
      !in_sec { next }
      !/^\|/ { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep {
        row = $0
        sub(/[[:space:]]+$/, "", row)
        gsub(/\\\|/, "\034", row)
        sub(/^\|/, "", row)
        sub(/\|$/, "", row)
        n = split(row, h, "|")
        for (i = 1; i <= n; i++) {
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h[i])
          if (h[i] == "Index") idx_col = i
          if (h[i] == "Slices") slice_col = i
        }
        next
      }
      {
        row = $0
        sub(/[[:space:]]+$/, "", row)
        gsub(/\\\|/, "\034", row)
        sub(/^\|/, "", row)
        sub(/\|$/, "", row)
        n = split(row, c, "|")
        link_cell = (idx_col > 0 && idx_col <= n) ? c[idx_col] : row
        dom = ""
        if (match(link_cell, /\]\(([^)#\/]+)\/README\.md\)/)) {
          dom = substr(link_cell, RSTART + 2, RLENGTH - 13)
        }
        sc = "__NONE__"
        if (slice_col > 0 && slice_col <= n) {
          sc = c[slice_col]
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", sc)
          if (sc == "") sc = "__NONE__"
        }
        printf "%d\034%s\034%s\n", FNR, dom, sc
      }
    ' "$VOCAB_README"
  )
  if ((saw_row == 0)); then fail "missing or empty ## Domains table in $VOCAB_README"; fi
}

validate_presets_table() {
  local readme="$1" required="$2"
  if ! grep -qx '## Presets' "$readme"; then
    if ((required == 1)); then fail "missing or empty ## Presets table in $readme"; fi
    return 0
  fi
  local kind ln val pkey saw_row=0
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\034' read -r kind ln val; do
    [[ -z "${kind:-}" ]] && continue
    case "$kind" in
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
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk '
      $0 == "## Presets" { in_sec = 1; sep = 0; preset_col = 0; vocab_col = 0; next }
      in_sec && /^## / { exit }
      !in_sec { next }
      !/^\|/ { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep {
        row = $0
        sub(/[[:space:]]+$/, "", row)
        gsub(/\\\|/, "\034", row)
        sub(/^\|/, "", row)
        sub(/\|$/, "", row)
        n = split(row, h, "|")
        for (i = 1; i <= n; i++) {
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h[i])
          if (h[i] == "Preset") preset_col = i
          if (h[i] == "Vocabularies") vocab_col = i
        }
        if (preset_col == 0) preset_col = 1
        if (vocab_col == 0) vocab_col = (n >= 3 ? 2 : n)
        next
      }
      {
        row = $0
        sub(/[[:space:]]+$/, "", row)
        gsub(/\\\|/, "\034", row)
        sub(/^\|/, "", row)
        sub(/\|$/, "", row)
        n = split(row, cols, "|")
        pname = (preset_col <= n) ? cols[preset_col] : ""
        gsub(/\034/, "|", pname)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", pname)
        printf "ROW\034%d\034%s\n", FNR, pname
        c = (vocab_col <= n) ? cols[vocab_col] : ""
        found = 0
        while (match(c, /`[^`]+`/)) {
          printf "SLUG\034%d\034%s\n", FNR, substr(c, RSTART + 1, RLENGTH - 2)
          c = substr(c, RSTART + RLENGTH)
          found = 1
        }
        if (!found) printf "EMPTY\034%d\034\n", FNR
      }
    ' "$readme"
  )
  if ((saw_row == 0)); then
    if ((required == 1)); then
      fail "missing or empty ## Presets table in $readme"
    else
      fail "empty ## Presets table in $readme"
    fi
  fi
}

validate_root_index_links() {
  local ln target sub_rel dom
  [[ -n "${MD_LINKS_CACHE[$VOCAB_README]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    normalize_path_var "$VOCAB_DIR/$target"
    sub_rel=""
    if [[ -n "$REPLY" && "$REPLY" == "$VOCAB_DIR_NORM/"* ]]; then
      sub_rel="${REPLY#"$VOCAB_DIR_NORM"/}"
    fi
    if [[ -z "$sub_rel" || "${sub_rel##*/}" != "$CATALOG_FILENAME" ]]; then
      chains=$((chains + 1))
      fail "vocabulary index link outside ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} in $VOCAB_README:$ln -> $target"
      continue
    fi
    dom="${sub_rel%/"$CATALOG_FILENAME"}"
    if [[ "$dom" == "$sub_rel" || "$dom" == */* ]]; then
      chains=$((chains + 1))
      fail "vocabulary index link outside ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} in $VOCAB_README:$ln -> $target"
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
  if ! grep -qx '## Domains' "$VOCAB_README"; then
    fail "missing ## Domains section in $VOCAB_README"
  else
    parse_root_domains_table
  fi
  validate_root_index_links
  local domain domain_readme actual declared
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_readme="$VOCAB_DIR/$domain/$CATALOG_FILENAME"
    if [[ -f "$domain_readme" ]]; then
      normalize_path_var "$domain_readme"
      if [[ -z "$REPLY" || -z "${LINKED_DOMAIN_READMES[$REPLY]:-}" ]]; then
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

validate_domain_links() {
  local domain="$1" domain_dir="$2" domain_dir_norm="$3" domain_readme="$4"
  local ln target sub_rel
  [[ -n "${MD_LINKS_CACHE[$domain_readme]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    normalize_path_var "$domain_dir/$target"
    sub_rel=""
    if [[ -n "$REPLY" && "$REPLY" == "$domain_dir_norm/"* ]]; then
      sub_rel="${REPLY#"$domain_dir_norm"/}"
    fi
    if [[ -z "$sub_rel" || "$sub_rel" == */* || "$sub_rel" == "$CATALOG_FILENAME" ]]; then
      chains=$((chains + 1))
      fail "domain index link outside ${VOCAB_DIRNAME}/${domain}/<slug>.md in $domain_readme:$ln -> $target"
    elif [[ ! -f "$REPLY" ]]; then
      fail "unresolved vocabulary slice link in $domain_readme:$ln -> $target"
    fi
  done <<<"${MD_LINKS_CACHE[$domain_readme]}"
}

validate_domain_slice_table() {
  local domain_dir="$1" domain_dir_norm="$2" domain_readme="$3" _vdst_map="$4"
  local -n _vdst_targets="$_vdst_map"
  local kind ln arg1 arg2 row_slug
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\034' read -r kind ln arg1 arg2; do
    [[ -z "${kind:-}" ]] && continue
    case "$kind" in
      BAD_COLS) fail "slice table row must have 5 columns (found $arg1) in $domain_readme:$ln" ;;
      EMPTY_CELL) fail "slice table row has empty column $arg1 in $domain_readme:$ln" ;;
      MISSING_LINK) fail "slice table row missing markdown link in File column in $domain_readme:$ln" ;;
      ROW_FILE)
        normalize_path_var "$domain_dir/$arg1"
        if [[ -n "$REPLY" && "$REPLY" == "$domain_dir_norm/"* && -f "$REPLY" ]]; then
          _vdst_targets["$REPLY"]=1
        fi
        ;;
      REL_EMPTY) fail "slice table Related column missing backticked slugs in $domain_readme:$ln" ;;
      REL)
        row_slug="${arg1##*/}"
        row_slug="${row_slug%.md}"
        if [[ "$arg2" == "$row_slug" ]]; then
          fail "self-referential Related slug '$arg2' in $domain_readme:$ln"
        elif [[ -z "${VOCAB_SLUG_OWNER[$arg2]:-}" ]]; then
          fail "unknown Related vocabulary slug '$arg2' in $domain_readme:$ln"
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk '
      $0 == "## Presets" { in_presets = 1; sep = 0; next }
      /^## / { in_presets = 0; sep = 0; next }
      !/^\|/ { sep = 0; next }
      in_presets { next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep { next }
      {
        row = $0
        sub(/[[:space:]]+$/, "", row)
        gsub(/\\\|/, "\034", row)
        sub(/^\|/, "", row)
        sub(/\|$/, "", row)
        n = split(row, c, "|")
        if (n != 5) {
          printf "BAD_COLS\034%d\034%d\034\n", FNR, n
          next
        }
        for (i = 1; i <= 5; i++) {
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", c[i])
          if (c[i] == "") printf "EMPTY_CELL\034%d\034%d\034\n", FNR, i
        }
        target = ""
        if (match(c[2], /\]\([^)#][^)]*\)/)) {
          target = substr(c[2], RSTART + 2, RLENGTH - 3)
          sub(/#.*/, "", target)
          printf "ROW_FILE\034%d\034%s\034\n", FNR, target
        } else {
          printf "MISSING_LINK\034%d\034\034\n", FNR
        }
        rel = c[4]
        found = 0
        while (match(rel, /`[^`]+`/)) {
          slug = substr(rel, RSTART + 1, RLENGTH - 2)
          printf "REL\034%d\034%s\034%s\n", FNR, target, slug
          rel = substr(rel, RSTART + RLENGTH)
          found = 1
        }
        if (!found) printf "REL_EMPTY\034%d\034%s\034\n", FNR, target
      }
    ' "$domain_readme"
  )
}

validate_domain_subindexes() {
  local domain domain_dir domain_dir_norm domain_readme sf
  for domain in "${DOMAIN_NAMES[@]}"; do
    domain_dir="$VOCAB_DIR/$domain"
    domain_readme="$domain_dir/$CATALOG_FILENAME"
    [[ -f "$domain_readme" ]] || continue
    normalize_path_var "$domain_dir"
    domain_dir_norm="$REPLY"
    validate_domain_links "$domain" "$domain_dir" "$domain_dir_norm" "$domain_readme"
    # shellcheck disable=SC2034  # passed by name to validate_domain_slice_table
    local -A domain_table_targets=()
    validate_domain_slice_table "$domain_dir" "$domain_dir_norm" "$domain_readme" domain_table_targets
    while IFS= read -r sf; do
      [[ -z "$sf" ]] && continue
      [[ "${sf##*/}" == "$CATALOG_FILENAME" ]] && continue
      normalize_path_var "$sf"
      if [[ -z "$REPLY" || -z "${domain_table_targets[$REPLY]:-}" ]]; then
        fail_orphan "orphan vocabulary slice not linked from $domain_readme: $sf"
      fi
    done < <(find "$domain_dir" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
    unset domain_table_targets
    validate_presets_table "$domain_readme" 0
  done
}

validate_slice_links_and_bullets() {
  local sf ln target
  for sf in "${ALL_SLICE_FILES[@]}"; do
    [[ -n "${MD_LINKS_CACHE[$sf]:-}" ]] || continue
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      chains=$((chains + 1))
      fail "spoke-to-spoke link in $sf:$ln -> $target"
    done <<<"${MD_LINKS_CACHE[$sf]}"
  done
  ((${#ALL_SLICE_FILES[@]} > 0)) || return 0
  local dup_file dup_ln first_file first_ln bullet
  # shellcheck disable=SC2016  # awk program uses literal $0
  while IFS=$'\034' read -r dup_file dup_ln first_file first_ln bullet; do
    [[ -z "${dup_file:-}" ]] && continue
    fail "duplicate vocabulary bullet in $dup_file:$dup_ln (also in $first_file:$first_ln): $bullet"
  done < <(
    LC_ALL=C awk '
      /^- / {
        raw = $0
        sub(/^- +/, "", raw)
        norm = raw
        gsub(/[[:space:]]+/, " ", norm)
        sub(/[[:space:]]+$/, "", norm)
        key = tolower(norm)
        if (key == "") next
        if (key in first_file) {
          if (first_file[key] != FILENAME) {
            printf "%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_file[key], first_ln[key], norm
          }
        } else {
          first_file[key] = FILENAME
          first_ln[key] = FNR
        }
      }
    ' "${ALL_SLICE_FILES[@]}"
  )
}

print_summary() {
  printf 'vocab-summary\tdomains=%s\tslices=%s\tpresets=%s\torphans=%s\tchains=%s\tfailures=%s\n' \
    "$domains" "$slices" "$presets" "$orphans" "$chains" "$failures"
}

main() {
  parse_args "$@"
  if [[ ! -d "$VOCAB_DIR" ]]; then
    fail "missing vocabulary directory: $VOCAB_DIR"
    print_summary
    exit "$EXIT_FAIL"
  fi
  normalize_path_var "$VOCAB_DIR"
  VOCAB_DIR_NORM="$REPLY"
  if [[ ! -f "$VOCAB_README" ]]; then
    fail "missing vocabulary catalog: $VOCAB_README"
  fi
  validate_vocab_root_files
  scan_domains_and_slices
  preload_vocab_md_links
  validate_root_index
  validate_domain_subindexes
  validate_slice_links_and_bullets
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
