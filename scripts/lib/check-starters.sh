# shellcheck shell=bash

readonly PROMPTS_BASE_PLACEHOLDER='<PROMPTS_BASE_URL>'
readonly SELF_CONTAINED_FOOTER=$'\n---\n\n## Task\n\n<your task, goal, or question>\n'
readonly ENGINEERING_RULES_FILENAME='engineering-rules.md'
readonly ASK_FIRST_HEADING='### Ask First'

starters=0
declare -a STARTER_FILES=() STANDALONE_STARTER_FILES=()

expected_self_contained() {
  local root_file="$1" raw_prompts_url="$2" line
  while IFS= read -r line || [[ -n "$line" ]]; do
    printf '%s\n' "${line//"$PROMPTS_BASE_PLACEHOLDER"/"$raw_prompts_url"}"
  done <"$root_file"
  printf '%s' "$SELF_CONTAINED_FOOTER"
}

validate_task_footer() {
  local file="$1" reference_starter="$2" LC_ALL=C
  if ! tail -c "${#SELF_CONTAINED_FOOTER}" -- "$file" | cmp -s - <(printf '%s' "$SELF_CONTAINED_FOOTER"); then
    fail "$file must end with the exact task footer (Fix: copy the final separator and Task section from $reference_starter through the final newline)"
  fi
}

extract_canonical_core_slice() {
  local file="$1" end_a="$2" end_b="${3:-}"
  awk -v ea="$end_a" -v eb="$end_b" '
    $0 == "## Core Invariants" { on = 1 }
    on && ($0 == ea || (eb != "" && $0 == eb)) { exit }
    on { print }
  ' "$file"
}

validate_standalone_stops() {
  local root_file="$1" standalone_file="$2" stop root_slice standalone_slice
  local -a stops=()
  [[ -f "$standalone_file" ]] || return 0
  mapfile -t stops < <(HEADING="$ASK_FIRST_HEADING" awk '/^#/ { in_section = ($0 == ENVIRON["HEADING"]); next } in_section && /^- /' "$root_file")
  if ((${#stops[@]} == 0)); then
    fail "$root_file has no Ask First stops under '$ASK_FIRST_HEADING' (Fix: add '- ...' stop bullets under '$ASK_FIRST_HEADING' in $root_file)"
    return 0
  fi
  for stop in "${stops[@]}"; do
    if ! grep -Fxq -e "$stop" "$standalone_file"; then fail "$standalone_file missing Ask First stop from $root_file: $stop (Fix: sync '## Core Invariants' through '## Boundaries' verbatim from $root_file)"; fi
  done
  if ! grep -Fxq -e '## Core Invariants' "$root_file"; then
    fail "$root_file missing '## Core Invariants' section (Fix: restore the '## Core Invariants' heading in $root_file)"
    return 0
  fi
  root_slice="$(extract_canonical_core_slice "$root_file" '## Symptom Triage' '## Read When')"
  standalone_slice="$(extract_canonical_core_slice "$standalone_file" '---')"
  if [[ -z "$root_slice" || -z "$standalone_slice" || "$root_slice" != "$standalone_slice" ]]; then
    fail "$standalone_file Core Invariants + Boundaries drifted from $root_file (Fix: copy '## Core Invariants' through '## Boundaries' verbatim from $root_file into $standalone_file)"
  fi
}

validate_starters() {
  local starters_dir="$1" root_file="$2" catalog_filename="$3" starters_dirname="$4" slug_md_re="$5"
  local self_contained_filename="$6" standalone_universal_filename="$7" default_prompts_dir="$8"
  shift 8
  local -a allowed_raw_bases=("$@")
  [[ -n "$starters_dir" ]] || return 0
  local starters_readme f rel self_contained_file
  starters_readme="$starters_dir/$catalog_filename"
  local -A starter_catalog_targets=()
  if [[ -f "$starters_readme" ]]; then collect_linked_targets "$starters_readme" "$starters_dir" starter_catalog_targets; fi
  local -a all_starter_files=()
  mapfile -t all_starter_files < <(find "$starters_dir" -type f | LC_ALL=C sort)
  for f in "${all_starter_files[@]}"; do
    rel="${f#"$starters_dir"/}"
    case "$rel" in
      "$catalog_filename") continue ;;
      */*) fail "nested starter path not permitted (expected ${starters_dirname}/<slug>.md): $f" ;;
      *)
        if [[ ! "$rel" =~ $slug_md_re ]]; then
          fail "unexpected starter file (expected ${catalog_filename} or lowercase hyphenated <slug>.md): $f"
          continue
        fi
        STARTER_FILES+=("$f")
        case "$rel" in
          "$standalone_universal_filename" | "$ENGINEERING_RULES_FILENAME") STANDALONE_STARTER_FILES+=("$f") ;;
          *) ;;
        esac
        if [[ "$rel" == "$ENGINEERING_RULES_FILENAME" ]]; then validate_task_footer "$f" "$self_contained_filename"; fi
        starters=$((starters + 1))
        normalize_path_var "$f"
        if [[ -f "$starters_readme" && -z "${starter_catalog_targets[$REPLY]:-}" ]]; then fail "starter not cataloged in $starters_readme: $f (Fix: add a Markdown link row for $rel in $starters_readme)"; fi
        validate_raw_urls_in_file "$f" "starter"
        ;;
    esac
  done
  if ((starters > 0)) && [[ ! -f "$starters_readme" ]]; then fail "missing starters catalog: $starters_readme (Fix: create $starters_readme indexing every starter)"; fi
  self_contained_file="$starters_dir/$self_contained_filename"
  if [[ -f "$self_contained_file" ]]; then
    local matched_sc=0 base expected_sc
    for base in "${allowed_raw_bases[@]}"; do
      expected_sc="$(expected_self_contained "$root_file" "$base/$default_prompts_dir")"
      if cmp -s "$self_contained_file" <(printf '%s\n' "$expected_sc"); then
        matched_sc=1
        break
      fi
    done
    if ((matched_sc == 0)); then
      fail "$self_contained_file drifted from $root_file (Fix: regenerate $self_contained_file from $root_file with $PROMPTS_BASE_PLACEHOLDER substituted plus exact task footer)"
    fi
  else
    fail "missing self-contained starter: $self_contained_file (Fix: generate $self_contained_file from $root_file)"
  fi
  validate_standalone_stops "$root_file" "$starters_dir/$standalone_universal_filename"
}
