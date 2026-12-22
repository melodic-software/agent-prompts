#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly EXIT_OK=0 EXIT_FAIL=1 EXIT_USAGE=2
readonly DEFAULT_PROMPTS_DIR="prompts" VOCAB_DIRNAME="vocabulary" CATALOG_FILENAME="README.md" FLOWS_FILENAME="flows.md"
readonly SLUG_RE='^[a-z0-9]+(-[a-z0-9]+)*$' SLUG_MD_RE='^[a-z0-9]+(-[a-z0-9]+)*\.md$'
readonly FLOW_SLICE_LINK_RE='^([a-z0-9]+(-[a-z0-9]+)*)/([a-z0-9]+(-[a-z0-9]+)*)\.md$'
readonly VOCAB_COMPOUND_RE='(^|-)and(-|$)|(^|-)or(-|$)'
readonly CONJUNCTION_RE='(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)'
readonly SLICE_MAX_LINES=94 MAX_FLOW_STAGE_LINKS=6

declare -rA VALID_FAMILIES=(['Product Experience']=1 ['Software Craft']=1 ['Platform Infrastructure']=1 ['Creative Media']=1)
declare -rA VALID_SCOPES=([Universal]=1 [Web]=1 [Backend]=1 [Distributed]=1 [Realtime]=1 [AI]=1 [2D]=1 [3D]=1 [XR]=1 [Media]=1)

PROMPTS_DIR="$DEFAULT_PROMPTS_DIR"
PROMPTS_SET=0
VOCAB_DIR="" VOCAB_DIR_NORM="" VOCAB_README="" VOCAB_FLOWS=""
domains=0 slices=0 flows=0 presets=0 orphans=0 chains=0 failures=0

declare -a DOMAIN_DIRS=() DOMAIN_NAMES=() ALL_SLICE_FILES=()
declare -A DOMAIN_DECLARED_SLICES=() DOMAIN_ACTUAL_SLICES=() DOMAIN_DECLARED_TITLE=()
declare -A LINKED_DOMAIN_READMES=() VOCAB_SLUG_OWNER=() PRESET_OWNER=()
declare -A ROOT_FLOW_ANCHORS=() FLOW_HEADING_ANCHORS=()
declare -A SLICE_IN_DEG=() FLOW_OR_PRESET_REACHED=() MD_LINKS_CACHE=()

usage() {
  cat <<USAGE
Usage: check-vocabulary.sh [prompts-dir] [--prompts-dir <path>]

Validates the 3-hop vocabulary hierarchy under <prompts-dir>/${VOCAB_DIRNAME}/:
  1. Root index (${VOCAB_DIRNAME}/${CATALOG_FILENAME}): 5-col ## Domains (4 Macro Families, title parity), ## Guided Flows (1:1 parity with ${FLOWS_FILENAME}), ## Presets, links only <domain>/${CATALOG_FILENAME} or ${FLOWS_FILENAME}, slice count parity, max depth 1.
  2. Guided flows (${VOCAB_DIRNAME}/${FLOWS_FILENAME}): zero and/or archetypes, valid modifier syntax/stages (0-5), 5-col stage tables (0.-5., <=${MAX_FLOW_STAGE_LINKS} base links, valid owner folder paths).
  3. Domain sub-indexes (<domain>/${CATALOG_FILENAME}): sibling-only links, MD001 heading progression, 5-col tables, closed 10-tag Scope enum, SSOT Related slugs (no broken/self links), zero orphans.
  4. Atomic slices (<domain>/<slug>.md): valid non-compound slugs, global uniqueness, <95 lines, MD001, zero and/or titles, zero cross-file links or duplicate bullets.
  5. Graph hygiene: every slice has in_deg >= 1 and 100% reachability across ${FLOWS_FILENAME} union Presets.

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

check_no_and_or() {
  local label="$1" value="$2" loc="$3"
  if [[ "${value,,}" =~ $CONJUNCTION_RE ]]; then
    fail "forbidden conjunction ('and'/'or') in ${label} '${value}' at ${loc}"
  fi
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
  VOCAB_FLOWS="$VOCAB_DIR/$FLOWS_FILENAME"
}

preload_vocab_md_links() {
  local -a files=()
  local domain domain_readme
  [[ -f "$VOCAB_README" ]] && files+=("$VOCAB_README")
  [[ -f "$VOCAB_FLOWS" ]] && files+=("$VOCAB_FLOWS")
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
          t = substr(s, RSTART + 2, RLENGTH - 3); s = substr(s, RSTART + RLENGTH); sub(/#.*/, "", t)
          if (t !~ /^(http:\/\/|https:\/\/|mailto:)/ && t !~ /<.*>/ && t ~ /\.md$/) printf "%s\034%d\034%s\n", FILENAME, FNR, t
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
    [[ "$base" == "$CATALOG_FILENAME" || "$base" == "$FLOWS_FILENAME" ]] && continue
    fail "stray markdown file in ${VOCAB_DIRNAME}/ root (expected ${VOCAB_DIRNAME}/<domain>/<slug>.md): $f"
  done < <(find "$VOCAB_DIR" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
  mapfile -t DOMAIN_DIRS < <(find "$VOCAB_DIR" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
}

scan_domain_slices() {
  local domain_dir="$1" domain="$2" sf base slug count=0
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
    [[ -f "$domain_readme" ]] || fail "missing domain vocabulary index: $domain_readme"
    scan_domain_slices "$domain_dir" "$domain"
    domains=$((domains + 1))
    DOMAIN_NAMES+=("$domain")
  done
}

parse_root_tables() {
  local kind ln a1 a2 a3 a4 saw_dom_sec=0 saw_dom_row=0 saw_flow_sec=0 saw_flow_row=0
  # shellcheck disable=SC2016  # awk program uses literal $0
  while IFS=$'\034' read -r kind ln a1 a2 a3 a4; do
    [[ -z "${kind:-}" ]] && continue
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
        if [[ -n "$a2" ]]; then
          check_no_and_or "domain title" "$a2" "$VOCAB_README:$ln"
          DOMAIN_DECLARED_TITLE["$a1"]="$a2"
        fi
        if [[ -n "$a3" ]]; then
          check_no_and_or "Macro Family" "$a3" "$VOCAB_README:$ln"
          if [[ -z "${VALID_FAMILIES[$a3]:-}" ]]; then
            fail "invalid Macro Family '$a3' for domain '$a1' in $VOCAB_README:$ln (allowed: Product Experience, Software Craft, Platform Infrastructure, Creative Media)"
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
      FLOW_BAD_LINK)
        saw_flow_row=1
        fail "guided flow row missing valid [flows.md#<anchor>](flows.md#<anchor>) link in $VOCAB_README:$ln"
        ;;
      FLOW_ROW)
        saw_flow_row=1
        [[ -n "$a1" ]] && check_no_and_or "guided flow archetype" "$a1" "$VOCAB_README:$ln"
        if [[ -n "${ROOT_FLOW_ANCHORS[$a2]:-}" ]]; then
          fail "duplicate guided flow anchor 'flows.md#$a2' in $VOCAB_README:$ln (already listed at line ${ROOT_FLOW_ANCHORS[$a2]})"
        else
          ROOT_FLOW_ANCHORS["$a2"]="$ln"
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk -v flows_file="$FLOWS_FILENAME" '
      function split_row(line, out,    row, n, i) {
        row = line; sub(/[[:space:]]+$/, "", row); gsub(/\\\|/, "\035", row)
        sub(/^\|/, "", row); sub(/\|$/, "", row); n = split(row, out, "|")
        for (i = 1; i <= n; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i]); gsub(/\035/, "|", out[i]) }
        return n
      }
      $0 == "## Domains" { sec = "DOM"; sep = 0; printf "DOM_SEC\034%d\034\034\034\034\n", FNR; next }
      $0 == "## Guided Flows" { sec = "FLOW"; sep = 0; printf "FLOW_SEC\034%d\034\034\034\034\n", FNR; next }
      /^## / { sec = ""; sep = 0; next }
      sec == "" || !/^\|/ { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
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
      sec == "FLOW" {
        n = split_row($0, c)
        arch = (n >= 1 ? c[1] : ""); cell = (n >= 2 ? c[2] : $0); anchor = ""
        if (match(cell, /\[[^]]+\]\([^)#]+#[a-z0-9-]+\)/)) {
          seg = substr(cell, RSTART, RLENGTH); split(seg, p, /\]\(/)
          ltxt = substr(p[1], 2); ltgt = substr(p[2], 1, length(p[2]) - 1); pref = flows_file "#"
          if (index(ltgt, pref) == 1) {
            cand = substr(ltgt, length(pref) + 1)
            if (cand ~ /^[a-z0-9-]+$/ && (index(ltxt, pref) != 1 || ltxt == ltgt)) anchor = cand
          }
        }
        if (anchor == "") printf "FLOW_BAD_LINK\034%d\034%s\034\034\034\n", FNR, arch
        else printf "FLOW_ROW\034%d\034%s\034%s\034\034\n", FNR, arch, anchor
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
  elif ((saw_flow_row == 0)); then
    fail "missing or empty ## Guided Flows table in $VOCAB_README"
  fi
}

validate_presets_table() {
  local readme="$1" required="$2"
  if ! grep -qx '## Presets' "$readme"; then
    ((required == 1)) && fail "missing or empty ## Presets table in $readme"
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
        else
          FLOW_OR_PRESET_REACHED["$val"]=1
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk '
      function split_row(line, out,    row, n, i) {
        row = line; sub(/[[:space:]]+$/, "", row); gsub(/\\\|/, "\035", row)
        sub(/^\|/, "", row); sub(/\|$/, "", row); n = split(row, out, "|")
        for (i = 1; i <= n; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i]); gsub(/\035/, "|", out[i]) }
        return n
      }
      $0 == "## Presets" { in_sec = 1; sep = 0; preset_col = 0; vocab_col = 0; next }
      in_sec && /^## / { exit }
      !in_sec || !/^\|/ { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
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
    if [[ "$target" == /* ]]; then
      chains=$((chains + 1))
      fail "vocabulary index link must be relative inside ${VOCAB_DIRNAME}/<domain>/${CATALOG_FILENAME} in $VOCAB_README:$ln -> $target"
      continue
    fi
    normalize_path_var "$VOCAB_DIR/$target"
    sub_rel=""
    if [[ -n "$REPLY" && "$REPLY" == "$VOCAB_DIR_NORM/"* ]]; then
      sub_rel="${REPLY#"$VOCAB_DIR_NORM"/}"
    fi
    if [[ "$sub_rel" == "$FLOWS_FILENAME" ]]; then
      [[ -f "$REPLY" ]] || fail "unresolved guided flows link in $VOCAB_README:$ln -> $target"
      continue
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
  parse_root_tables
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

validate_flow_slice_link() {
  local ln="$1" text="$2" target="$3" link_dom link_slug owner
  if [[ ! "$target" =~ $FLOW_SLICE_LINK_RE ]]; then
    fail "invalid slice link path '$target' in $VOCAB_FLOWS:$ln (expected <domain>/<slug>.md)"
    return 0
  fi
  link_dom="${BASH_REMATCH[1]}"
  link_slug="${BASH_REMATCH[3]}"
  if [[ "$text" != "$link_slug" ]]; then
    fail "slice link label '$text' does not match slug '$link_slug' in $VOCAB_FLOWS:$ln -> $target"
  fi
  owner="${VOCAB_SLUG_OWNER[$link_slug]:-}"
  if [[ -z "$owner" ]]; then
    fail "unknown vocabulary slice '$link_slug' in $VOCAB_FLOWS:$ln -> $target"
  elif [[ "$owner" != "$link_dom" ]]; then
    fail "wrong domain folder for slice '$link_slug' in $VOCAB_FLOWS:$ln -> $target (actual folder: ${owner}/${link_slug}.md)"
  elif [[ ! -f "$VOCAB_DIR/$target" ]]; then
    fail "unresolved slice link in $VOCAB_FLOWS:$ln -> $target"
  else
    FLOW_OR_PRESET_REACHED["$link_slug"]=1
  fi
}

validate_flows_file() {
  if [[ ! -f "$VOCAB_FLOWS" ]]; then
    fail "missing guided flows file: $VOCAB_FLOWS"
    return 0
  fi
  local fln ftarget
  if [[ -n "${MD_LINKS_CACHE[$VOCAB_FLOWS]:-}" ]]; then
    while IFS=$'\t' read -r fln ftarget; do
      [[ -z "${ftarget:-}" ]] && continue
      if [[ "$ftarget" == /* ]]; then
        chains=$((chains + 1))
        fail "guided flows link must be relative inside ${VOCAB_DIRNAME}/ in $VOCAB_FLOWS:$fln -> $ftarget"
        continue
      fi
      normalize_path_var "$VOCAB_DIR/$ftarget"
      if [[ -z "$REPLY" || "$REPLY" != "$VOCAB_DIR_NORM/"* ]]; then
        chains=$((chains + 1))
        fail "guided flows link outside ${VOCAB_DIRNAME}/ in $VOCAB_FLOWS:$fln -> $ftarget"
      fi
    done <<<"${MD_LINKS_CACHE[$VOCAB_FLOWS]}"
  fi
  local kind ln a1 a2 a3
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\034' read -r kind ln a1 a2 a3; do
    [[ -z "${kind:-}" ]] && continue
    case "$kind" in
      MD001) fail "heading level skip (MD001: H${a1} to H${a2}) in $VOCAB_FLOWS:$ln" ;;
      ARCH)
        flows=$((flows + 1))
        check_no_and_or "guided flow heading" "$a1" "$VOCAB_FLOWS:$ln"
        if [[ -z "${a2:-}" ]]; then
          fail "guided flow heading '$a1' yields empty anchor in $VOCAB_FLOWS:$ln"
        elif [[ -n "${FLOW_HEADING_ANCHORS[$a2]:-}" ]]; then
          fail "duplicate guided flow heading anchor '#$a2' in $VOCAB_FLOWS:$ln"
        else
          FLOW_HEADING_ANCHORS["$a2"]="$a1"
        fi
        ;;
      ARCH_STAGES) fail "guided flow '$a1' must have exactly 6 stages (0.-5., found $a2) in $VOCAB_FLOWS:$ln" ;;
      MOD_FMT) fail "malformed modifier line in guided flow '$a1' at $VOCAB_FLOWS:$ln (expected: - **Modifier \`<Label>\` (Stages <csv>):** [slug](domain/slug.md), ...)" ;;
      MOD_STAGE) fail "invalid modifier stage '$a2' for Modifier '$a1' in $VOCAB_FLOWS:$ln (expected unique integers 0-5)" ;;
      MOD_NO_LINKS) fail "modifier '$a1' missing [slug](domain/slug.md) links in $VOCAB_FLOWS:$ln" ;;
      MOD_STRAY) fail "modifier '$a1' contains stray unlinked text '$a2' in $VOCAB_FLOWS:$ln" ;;
      TBL_HDR) fail "stage table header in '$a1' must be '| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |' at $VOCAB_FLOWS:$ln" ;;
      TBL_DUP) fail "duplicate stage table in guided flow '$a1' at $VOCAB_FLOWS:$ln" ;;
      TBL_COLS) fail "stage table row in '$a1' must have 5 columns (found $a2) in $VOCAB_FLOWS:$ln" ;;
      TBL_EMPTY) fail "stage table row in '$a1' has empty column $a2 in $VOCAB_FLOWS:$ln" ;;
      STAGE_NUM) fail "stage row in '$a1' missing leading stage number '0.'-'5.' (found '$a2') in $VOCAB_FLOWS:$ln" ;;
      STAGE_ORDER) fail "out-of-order stage number '$a2' in '$a1' (expected '$a3') in $VOCAB_FLOWS:$ln" ;;
      STAGE_NO_LINKS) fail "stage $a2 in '$a1' missing [slug](domain/slug.md) links in $VOCAB_FLOWS:$ln" ;;
      STAGE_TOO_MANY) fail "stage $a2 in '$a1' exceeds max ${MAX_FLOW_STAGE_LINKS} base links (found $a3) in $VOCAB_FLOWS:$ln" ;;
      STAGE_DUP_LINK) fail "duplicate slice link '$a2' in stage of '$a1' at $VOCAB_FLOWS:$ln" ;;
      STAGE_STRAY) fail "stage vocabularies in '$a1' contains stray token outside [slug](domain/slug.md) in $VOCAB_FLOWS:$ln" ;;
      LINK) validate_flow_slice_link "$ln" "$a1" "$a2" ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk -v max_links="$MAX_FLOW_STAGE_LINKS" '
      function split_row(line, out,    row, n, i) {
        row = line; sub(/[[:space:]]+$/, "", row); gsub(/\\\|/, "\035", row)
        sub(/^\|/, "", row); sub(/\|$/, "", row); n = split(row, out, "|")
        for (i = 1; i <= n; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i]); gsub(/\035/, "|", out[i]) }
        return n
      }
      function gfm_anchor(s,    a) {
        a = tolower(s); gsub(/^[[:space:]]+|[[:space:]]+$/, "", a)
        gsub(/[^a-z0-9 -]/, "", a); gsub(/ /, "-", a); return a
      }
      function flush_arch() {
        if (cur_arch != "" && stage_count != 6)
          printf "ARCH_STAGES\034%d\034%s\034%d\034\n", cur_arch_ln, cur_arch, stage_count
      }
      /^```/ { in_fence = !in_fence; next }
      in_fence { next }
      /^#{1,6} / {
        match($0, /^#+/); lvl = RLENGTH; ht = substr($0, lvl + 1); gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
        if (prev_h > 0 && lvl > prev_h + 1) printf "MD001\034%d\034%d\034%d\034\n", FNR, prev_h, lvl
        prev_h = lvl
        if (lvl == 2) {
          flush_arch(); sep = 0
          if (ht == "Contents") { in_contents = 1; cur_arch = "" }
          else {
            in_contents = 0; cur_arch = ht; cur_arch_ln = FNR; stage_count = 0; table_count = 0
            printf "ARCH\034%d\034%s\034%s\034\n", FNR, ht, gfm_anchor(ht)
          }
        }
        next
      }
      cur_arch == "" || in_contents { next }
      /^- (\*\*)?Modifier/ {
        if ($0 !~ /^- \*\*Modifier `[^`]+` \(Stages [^)]+\):\*\* .+$/) { printf "MOD_FMT\034%d\034%s\034\034\n", FNR, cur_arch; next }
        line = $0; sub(/^- \*\*Modifier `/, "", line); idx = index(line, "` (Stages ")
        if (idx == 0) { printf "MOD_FMT\034%d\034%s\034\034\n", FNR, cur_arch; next }
        label = substr(line, 1, idx - 1); rest = substr(line, idx + 10); idx2 = index(rest, "):** ")
        if (idx2 == 0) { printf "MOD_FMT\034%d\034%s\034\034\n", FNR, cur_arch; next }
        ns = split(substr(rest, 1, idx2 - 1), st_arr, ","); delete st_seen
        for (i = 1; i <= ns; i++) {
          tok = st_arr[i]; gsub(/^[[:space:]]+|[[:space:]]+$/, "", tok)
          if (tok !~ /^[0-5]$/ || (tok in st_seen)) printf "MOD_STAGE\034%d\034%s\034%s\034\n", FNR, label, tok
          else st_seen[tok] = 1
        }
        rem = substr(rest, idx2 + 5); lcnt = 0
        while (match(rem, /\[[^]]+\]\([^)]+\)/)) {
          seg = substr(rem, RSTART, RLENGTH); split(seg, lp, /\]\(/)
          printf "LINK\034%d\034%s\034%s\034\n", FNR, substr(lp[1], 2), substr(lp[2], 1, length(lp[2]) - 1)
          rem = substr(rem, 1, RSTART - 1) substr(rem, RSTART + RLENGTH); lcnt++
        }
        if (lcnt == 0) printf "MOD_NO_LINKS\034%d\034%s\034\034\n", FNR, label
        gsub(/[,;[:space:]]+/, "", rem)
        if (rem != "") printf "MOD_STRAY\034%d\034%s\034%s\034\n", FNR, label, rem
        next
      }
      !/^\|/ { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep {
        n = split_row($0, h)
        if (n != 5 || h[1] != "Stage" || h[2] != "Goal" || h[3] != "Specialist Roles" || h[4] != "Vocabularies" || h[5] != "Exit Gate")
          printf "TBL_HDR\034%d\034%s\034\034\n", FNR, cur_arch
        if (++table_count > 1) printf "TBL_DUP\034%d\034%s\034\034\n", FNR, cur_arch
        next
      }
      {
        n = split_row($0, c)
        if (n != 5) { printf "TBL_COLS\034%d\034%s\034%d\034\n", FNR, cur_arch, n; next }
        for (i = 1; i <= 5; i++) if (c[i] == "") printf "TBL_EMPTY\034%d\034%s\034%d\034\n", FNR, cur_arch, i
        st = c[1]; sub(/^\*+/, "", st)
        if (match(st, /^[0-9]+\./)) {
          snum = substr(st, 1, RLENGTH - 1) + 0
          if (snum != stage_count || snum < 0 || snum > 5) printf "STAGE_ORDER\034%d\034%s\034%d\034%d\n", FNR, cur_arch, snum, stage_count
          stage_count++
        } else { snum = -1; printf "STAGE_NUM\034%d\034%s\034%s\034\n", FNR, cur_arch, c[1] }
        rem = c[4]; lcnt = 0; delete lseen
        while (match(rem, /\[[^]]+\]\([^)]+\)/)) {
          seg = substr(rem, RSTART, RLENGTH); split(seg, lp, /\]\(/)
          ltxt = substr(lp[1], 2); ltgt = substr(lp[2], 1, length(lp[2]) - 1)
          if (ltgt in lseen) printf "STAGE_DUP_LINK\034%d\034%s\034%s\034\n", FNR, cur_arch, ltgt
          else lseen[ltgt] = 1
          printf "LINK\034%d\034%s\034%s\034\n", FNR, ltxt, ltgt
          rem = substr(rem, 1, RSTART - 1) substr(rem, RSTART + RLENGTH); lcnt++
        }
        if (lcnt == 0) printf "STAGE_NO_LINKS\034%d\034%s\034%d\034\n", FNR, cur_arch, snum
        else if (lcnt > max_links) printf "STAGE_TOO_MANY\034%d\034%s\034%d\034%d\n", FNR, cur_arch, snum, lcnt
        if (rem ~ /(`|\]\(|\.md)/) printf "STAGE_STRAY\034%d\034%s\034\034\n", FNR, cur_arch
      }
      END { flush_arch() }
    ' "$VOCAB_FLOWS"
  )
  ((flows == 0)) && fail "no ## <Archetype> headings found in $VOCAB_FLOWS"
  local anchor
  local -a anchors=()
  if ((${#ROOT_FLOW_ANCHORS[@]} > 0)); then
    mapfile -t anchors < <(printf '%s\n' "${!ROOT_FLOW_ANCHORS[@]}" | LC_ALL=C sort)
    for anchor in "${anchors[@]}"; do
      if [[ -z "${FLOW_HEADING_ANCHORS[$anchor]:-}" ]]; then
        fail "root ## Guided Flows link 'flows.md#$anchor' ($VOCAB_README:${ROOT_FLOW_ANCHORS[$anchor]}) has no matching ## <Archetype> heading in $VOCAB_FLOWS"
      fi
    done
  fi
  if ((${#FLOW_HEADING_ANCHORS[@]} > 0)); then
    mapfile -t anchors < <(printf '%s\n' "${!FLOW_HEADING_ANCHORS[@]}" | LC_ALL=C sort)
    for anchor in "${anchors[@]}"; do
      if [[ -z "${ROOT_FLOW_ANCHORS[$anchor]:-}" ]]; then
        fail "guided flow '## ${FLOW_HEADING_ANCHORS[$anchor]}' (flows.md#$anchor) in $VOCAB_FLOWS missing from ## Guided Flows table in $VOCAB_README"
      fi
    done
  fi
}

validate_domain_links() {
  local domain="$1" domain_dir="$2" domain_dir_norm="$3" domain_readme="$4" ln target sub_rel
  [[ -n "${MD_LINKS_CACHE[$domain_readme]:-}" ]] || return 0
  while IFS=$'\t' read -r ln target; do
    [[ -z "${target:-}" ]] && continue
    if [[ "$target" == /* ]]; then
      chains=$((chains + 1))
      fail "domain index link must be relative inside ${VOCAB_DIRNAME}/${domain}/<slug>.md in $domain_readme:$ln -> $target"
      continue
    fi
    normalize_path_var "$domain_dir/$target"
    sub_rel=""
    if [[ -n "$REPLY" && "$REPLY" == "$domain_dir_norm/"* ]]; then sub_rel="${REPLY#"$domain_dir_norm"/}"; fi
    if [[ -z "$sub_rel" || "$sub_rel" == */* || "$sub_rel" == "$CATALOG_FILENAME" ]]; then
      chains=$((chains + 1))
      fail "domain index link outside ${VOCAB_DIRNAME}/${domain}/<slug>.md in $domain_readme:$ln -> $target"
    elif [[ ! -f "$REPLY" ]]; then
      fail "unresolved vocabulary slice link in $domain_readme:$ln -> $target"
    fi
  done <<<"${MD_LINKS_CACHE[$domain_readme]}"
}

validate_domain_slice_table() {
  local domain="$1" domain_dir="$2" domain_dir_norm="$3" domain_readme="$4" _vdst_map="$5"
  local -n _vdst_targets="$_vdst_map"
  local kind ln arg1 arg2 row_slug
  # shellcheck disable=SC2016  # awk program uses literal $0 and markdown backticks
  while IFS=$'\034' read -r kind ln arg1 arg2; do
    [[ -z "${kind:-}" ]] && continue
    case "$kind" in
      NO_H1) fail "missing # H1 title in $domain_readme" ;;
      H1)
        check_no_and_or "domain H1 title" "$arg1" "$domain_readme:$ln"
        if [[ -n "${DOMAIN_DECLARED_TITLE[$domain]:-}" && "${DOMAIN_DECLARED_TITLE[$domain]}" != "$arg1" ]]; then
          fail "domain '$domain' title mismatch: $VOCAB_README has '${DOMAIN_DECLARED_TITLE[$domain]}' but $domain_readme:$ln has '# $arg1'"
        fi
        ;;
      MD001) fail "heading level skip (MD001: H${arg1} to H${arg2}, H2 required before H3) in $domain_readme:$ln" ;;
      H3) check_no_and_or "domain sub-group heading" "$arg1" "$domain_readme:$ln" ;;
      BAD_COLS) fail "slice table row must have 5 columns (found $arg1) in $domain_readme:$ln" ;;
      EMPTY_CELL) fail "slice table row has empty column $arg1 in $domain_readme:$ln" ;;
      ROW_TITLE) check_no_and_or "slice Title" "$arg1" "$domain_readme:$ln" ;;
      MISSING_LINK) fail "slice table row missing markdown link in File column in $domain_readme:$ln" ;;
      ROW_FILE)
        if [[ "$arg1" == /* ]]; then
          fail "slice table File link must be relative in $domain_readme:$ln -> $arg1"
        else
          normalize_path_var "$domain_dir/$arg1"
          if [[ -n "$REPLY" && "$REPLY" == "$domain_dir_norm/"* && -f "$REPLY" ]]; then _vdst_targets["$REPLY"]=1; fi
        fi
        ;;
      SCOPE_EMPTY) fail "empty Scope token in $domain_readme:$ln" ;;
      SCOPE_DUP) fail "duplicate Scope tag '$arg1' in $domain_readme:$ln" ;;
      SCOPE_TOK)
        if [[ -z "${VALID_SCOPES[$arg1]:-}" ]]; then
          fail "unknown Scope tag '$arg1' in $domain_readme:$ln (allowed: Universal, Web, Backend, Distributed, Realtime, AI, 2D, 3D, XR, Media)"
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
        else
          SLICE_IN_DEG["$arg2"]=$((${SLICE_IN_DEG[$arg2]:-0} + 1))
        fi
        ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk '
      function split_row(line, out,    row, n, i) {
        row = line; sub(/[[:space:]]+$/, "", row); gsub(/\\\|/, "\035", row)
        sub(/^\|/, "", row); sub(/\|$/, "", row); n = split(row, out, "|")
        for (i = 1; i <= n; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i]); gsub(/\035/, "|", out[i]) }
        return n
      }
      /^```/ { in_fence = !in_fence; next }
      in_fence { next }
      /^#{1,6} / {
        match($0, /^#+/); lvl = RLENGTH; ht = substr($0, lvl + 1); gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
        if (lvl == 1 && !has_h1) { has_h1 = 1; printf "H1\034%d\034%s\034\n", FNR, ht }
        if (prev_h > 0 && lvl > prev_h + 1) printf "MD001\034%d\034%d\034%d\n", FNR, prev_h, lvl
        if (lvl == 3) printf "H3\034%d\034%s\034\n", FNR, ht
        prev_h = lvl
        if (lvl == 2) { in_presets = (ht == "Presets" ? 1 : 0); sep = 0 }
        next
      }
      !/^\|/ || in_presets { sep = 0; next }
      /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/ { sep = 1; next }
      !sep { next }
      {
        n = split_row($0, c)
        if (n != 5) { printf "BAD_COLS\034%d\034%d\034\n", FNR, n; next }
        for (i = 1; i <= 5; i++) if (c[i] == "") printf "EMPTY_CELL\034%d\034%d\034\n", FNR, i
        if (c[1] != "") printf "ROW_TITLE\034%d\034%s\034\n", FNR, c[1]
        target = ""
        if (match(c[2], /\]\([^)#][^)]*\)/)) {
          target = substr(c[2], RSTART + 2, RLENGTH - 3); sub(/#.*/, "", target)
          printf "ROW_FILE\034%d\034%s\034\n", FNR, target
        } else printf "MISSING_LINK\034%d\034\034\n", FNR
        if (c[3] != "") {
          ns = split(c[3], sc_arr, ","); delete seen_sc
          for (j = 1; j <= ns; j++) {
            tok = sc_arr[j]; gsub(/^[[:space:]]+|[[:space:]]+$/, "", tok)
            if (tok == "") printf "SCOPE_EMPTY\034%d\034\034\n", FNR
            else if (tok in seen_sc) printf "SCOPE_DUP\034%d\034%s\034\n", FNR, tok
            else { seen_sc[tok] = 1; printf "SCOPE_TOK\034%d\034%s\034\n", FNR, tok }
          }
        }
        rel = c[4]; found = 0
        while (match(rel, /`[^`]+`/)) {
          printf "REL\034%d\034%s\034%s\n", FNR, target, substr(rel, RSTART + 1, RLENGTH - 2)
          rel = substr(rel, RSTART + RLENGTH); found = 1
        }
        if (!found) printf "REL_EMPTY\034%d\034%s\034\n", FNR, target
      }
      END { if (!has_h1) printf "NO_H1\0341\034\034\n" }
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
    validate_domain_slice_table "$domain" "$domain_dir" "$domain_dir_norm" "$domain_readme" domain_table_targets
    while IFS= read -r sf; do
      [[ -z "$sf" || "${sf##*/}" == "$CATALOG_FILENAME" ]] && continue
      normalize_path_var "$sf"
      if [[ -z "$REPLY" || -z "${domain_table_targets[$REPLY]:-}" ]]; then
        fail_orphan "orphan vocabulary slice not linked from $domain_readme: $sf"
      fi
    done < <(find "$domain_dir" -mindepth 1 -maxdepth 1 -type f -name '*.md' | LC_ALL=C sort)
    unset domain_table_targets
    validate_presets_table "$domain_readme" 0
  done
}

validate_slice_links_and_content() {
  local sf ln target
  for sf in "${ALL_SLICE_FILES[@]}"; do
    [[ -s "$sf" ]] || fail "empty vocabulary slice: $sf"
    [[ -n "${MD_LINKS_CACHE[$sf]:-}" ]] || continue
    while IFS=$'\t' read -r ln target; do
      [[ -z "${target:-}" ]] && continue
      chains=$((chains + 1))
      fail "spoke-to-spoke link in $sf:$ln -> $target"
    done <<<"${MD_LINKS_CACHE[$sf]}"
  done
  ((${#ALL_SLICE_FILES[@]} > 0)) || return 0
  local kind f a1 a2 a3 a4
  # shellcheck disable=SC2016  # awk program uses literal $0
  while IFS=$'\034' read -r kind f a1 a2 a3 a4; do
    [[ -z "${kind:-}" ]] && continue
    case "$kind" in
      LINES) fail "vocabulary slice exceeds < 95-line cap ($a1 lines): $f" ;;
      NO_H1) fail "missing # H1 title in vocabulary slice: $f" ;;
      SLICE_H1) check_no_and_or "slice H1 title" "$a2" "$f:$a1" ;;
      SLICE_MD001) fail "heading level skip (MD001: H${a2} to H${a3}, H2 required before H3) in $f:$a1" ;;
      DUP_BULLET) fail "duplicate vocabulary bullet in $f:$a1 (also in $a2:$a3): $a4" ;;
      *) ;;
    esac
  done < <(
    LC_ALL=C awk -v max_lines="$SLICE_MAX_LINES" '
      function flush_slice() {
        if (prev_file == "") return
        if (prev_lines > max_lines) printf "LINES\034%s\034%d\034\034\034\n", prev_file, prev_lines
        if (!has_h1) printf "NO_H1\034%s\0341\034\034\034\n", prev_file
      }
      FNR == 1 { flush_slice(); prev_file = FILENAME; prev_lines = 0; has_h1 = 0; prev_h = 0; in_fence = 0 }
      { prev_lines = FNR }
      /^```/ { in_fence = !in_fence; next }
      in_fence { next }
      /^#{1,6} / {
        match($0, /^#+/); lvl = RLENGTH; ht = substr($0, lvl + 1); gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
        if (lvl == 1 && !has_h1) { has_h1 = 1; printf "SLICE_H1\034%s\034%d\034%s\034\034\n", FILENAME, FNR, ht }
        if (prev_h > 0 && lvl > prev_h + 1) printf "SLICE_MD001\034%s\034%d\034%d\034%d\034\n", FILENAME, FNR, prev_h, lvl
        prev_h = lvl; next
      }
      /^- / {
        norm = $0; sub(/^- +/, "", norm); gsub(/[[:space:]]+/, " ", norm); sub(/[[:space:]]+$/, "", norm)
        key = tolower(norm)
        if (key == "") next
        if (key in first_file) {
          if (first_file[key] != FILENAME) printf "DUP_BULLET\034%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_file[key], first_ln[key], norm
        } else { first_file[key] = FILENAME; first_ln[key] = FNR }
      }
      END { flush_slice() }
    ' "${ALL_SLICE_FILES[@]}"
  )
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
      fail "unreachable vocabulary slice '$slug' (${owner}/${slug}.md): not listed in ${FLOWS_FILENAME} or any ## Presets table"
    fi
  done
}

print_summary() {
  printf 'vocab-summary\tdomains=%s\tslices=%s\tflows=%s\tpresets=%s\torphans=%s\tchains=%s\tfailures=%s\n' \
    "$domains" "$slices" "$flows" "$presets" "$orphans" "$chains" "$failures"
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
  [[ -f "$VOCAB_README" ]] || fail "missing vocabulary catalog: $VOCAB_README"
  validate_vocab_root_files
  scan_domains_and_slices
  preload_vocab_md_links
  validate_root_index
  validate_flows_file
  validate_domain_subindexes
  validate_slice_links_and_content
  validate_graph_and_reachability
  print_summary
  ((failures == 0)) && exit "$EXIT_OK"
  exit "$EXIT_FAIL"
}

main "$@"
