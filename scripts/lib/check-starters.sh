# shellcheck shell=bash

readonly ENGINEERING_RULES_FILENAME='engineering-rules.md'

starters=0
declare -a STARTER_FILES=() STANDALONE_STARTER_FILES=()

validate_starters() {
  local starters_dir="$1" catalog_filename="$2" starters_dirname="$3" slug_md_re="$4"
  local standalone_universal_filename="$5"
  [[ -n "$starters_dir" ]] || return 0
  local starters_readme f rel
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
        starters=$((starters + 1))
        normalize_path_var "$f"
        if [[ -f "$starters_readme" && -z "${starter_catalog_targets[$REPLY]:-}" ]]; then fail "starter not cataloged in $starters_readme: $f (Fix: add a Markdown link row for $rel in $starters_readme)"; fi
        validate_raw_urls_in_file "$f" "starter"
        ;;
    esac
  done
  if ((starters > 0)) && [[ ! -f "$starters_readme" ]]; then fail "missing starters catalog: $starters_readme (Fix: create $starters_readme indexing every starter)"; fi
}
