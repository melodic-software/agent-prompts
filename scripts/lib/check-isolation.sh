# shellcheck shell=bash

readonly SHOUTING_RE='\b(IMPORTANT|MUST|NEVER|CRITICAL|ALWAYS|REQUIRED|MANDATORY|STRICTLY|ESSENTIAL)\b'
readonly STANDALONE_URL_RE='https?://'
readonly STANDALONE_ORG_RE='\b(melodic-software|agent-prompts)\b'
readonly Q1_ORG_TOOLS_RE='(\b(gh[[:space:]]+preflight|host-inspect|automation\.json)\b|\bcloud-delegate([[:space:]`"'\''/,;:)]|\.([^m]|$)|$))'
readonly Q1_VENDOR_TYPES_RE='\b(Amazon[[:space:]]+S3|AWS[[:space:]]+S3|S3[A-Z][A-Za-z0-9]+|Stripe[A-Z][A-Za-z0-9]*)\b'
readonly Q1_CLR_TOKENS_RE="(\\b(ImmutableArray|ReadOnlySpan|FrozenSet|FrozenDictionary|ArgumentOutOfRangeException|UnreachableException)\\b|\`nameof\`)"
readonly MODEL_TOKENS_RE='\b(opus|sonnet|haiku|fable|mythos|gpt([0-9.-][0-9a-z.-]*)?|o[134](-mini|-pro)?|flash-lite|llama[0-9.-]*|qwen[0-9.-]*|deepseek|mistral|grok-[0-9][0-9a-z.-]*|codex-[0-9][0-9a-z.-]*|claude-[a-z]+-[0-9][0-9a-z.-]*|claude-[0-9][0-9a-z.-]*|gemini-[0-9][0-9a-z.-]*|gemini-(flash|pro|ultra|exp)[0-9a-z.-]*)\b'
readonly HOST_PATH_RE='([/](home|Users)[/][A-Za-z0-9._-]+|(^|[^[:alnum:]_.:-])[/]root[/]|[A-Za-z]:[\\]Users[\\][A-Za-z0-9._-]+|[/]mnt[/][a-z][/]Users[/]|\b100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\.[0-9]{1,3}\.[0-9]{1,3}\b|\b192\.168\.[0-9]{1,3}\.[0-9]{1,3}\b|\b10\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\b|\b172\.(1[6-9]|2[0-9]|3[0-1])\.[0-9]{1,3}\.[0-9]{1,3}\b)'

declare -rA VENDOR_GROUPS=(
  [antigravity]='antigravity|grill-me' ['claude-code']='claude|anthropic'
  [codex]='codex|openai|chatgpt' [gemini]='gemini'
  [cursor]='grok|xai' [opencode]='opencode'
  [windsurf]='windsurf' [copilot]='copilot'
)
declare -rA GOOGLE_ALLOWED_SLUGS=([antigravity]=1 [gemini]=1)
readonly CURSOR_CASE_RE='\bCursor\b' GOOGLE_ICASE_RE='\bgoogle\b'
readonly CURSOR_ICASE_RE='(\.cursor(/|rules)|\bcursorrules\b|\.mdc\b|\bcursor[[:space:]-]+(ide|editor|rules|skills|agent|composer)\b)'

readonly FILLER_CHECK=CHK-01 TASK_PATH_CHECK=CHK-06 ADAPTER_DOCS_CHECK=CHK-08 DUPLICATE_RULE_CHECK=CHK-11
readonly RULE_SPOKE_RE='^(references|workflows)/[^/]+[.]md$'
readonly DUPLICATE_RULE_MIN_WORDS=12
readonly TASK_STARTER_FILENAME='remote-fetch-task.md'
readonly TASK_EXAMPLE="\`<optional: parameter overrides or session-voice modifier such as tasks/apply-simplified-technical-english/verbatim.md>\`"
readonly FILLER_RE='(^|[^[:alnum:]_])(reasonably|where[[:space:]]+appropriate|as[[:space:]]+needed|serves[[:space:]]+as|boasts)([^[:alnum:]_]|$)'

check_prompt_text() {
  local scanner="$1" root="$2" prompts="$3" starters="$4" tasks="$5" video_flow="$6" findings finding
  shift 6
  if ! findings="$(LC_ALL=C awk \
    -v task_check="$TASK_PATH_CHECK" -v filler_check="$FILLER_CHECK" -v duplicate_check="$DUPLICATE_RULE_CHECK" \
    -v root="$root" -v prefix="$prompts/" -v rule_spoke="$RULE_SPOKE_RE" \
    -v task_file="$starters/$TASK_STARTER_FILENAME" -v example="$TASK_EXAMPLE" -v task_dir="$tasks" \
    -v filler="$FILLER_RE" -v video_flow="$video_flow" \
    -v minimum="$DUPLICATE_RULE_MIN_WORDS" -f "$scanner" "$@")"; then
    fail "prompt prose scan failed (Fix: check $scanner and its inputs)"
    return
  fi
  while IFS= read -r finding; do
    [[ -z "$finding" ]] || fail "$finding"
  done <<<"$findings"
}

check_adapter_docs() {
  local adapter="$1" catalog="$2"
  if ! LC_ALL=C awk -v target="(${adapter##*/})" '
    {
      catalog = (FILENAME == ARGV[1])
      if (catalog && !index($0, target)) next
      rest = $0
      while (match(rest, /\]\(https:\/\/[[:alnum:]][[:alnum:].-]*[.][[:alpha:]]+([/?#][^[:space:])<>]*)?\)/)) {
        link = substr(rest, RSTART + 2, RLENGTH - 3)
        rest = substr(rest, RSTART + RLENGTH)
        sub(/[?#].*$/, "", link)
        sub(/\/$/, "", link)
        if (catalog) upstream = link
        else if (upstream != "" && (link == upstream || index(link, upstream "/") == 1)) found = 1
      }
    }
    END { exit !found }
  ' "$catalog" "$adapter"; then
    fail "$ADAPTER_DOCS_CHECK missing upstream documentation in $adapter (Fix: link to the official HTTPS documentation listed in $catalog)"
  fi
}

build_word_vendor_re() {
  local exclude="${1:-}" key
  local -a parts=()
  for key in "${!VENDOR_GROUPS[@]}"; do
    [[ "$key" == "$exclude" ]] && continue
    parts+=("${VENDOR_GROUPS[$key]}")
  done
  local IFS='|'
  REPLY="\\b(${parts[*]})\\b"
}

batch_grep_fail() {
  local mode="$1" pattern="$2" msg_prefix="$3" fix_hint="$4" hit
  shift 4
  (($# > 0)) || return 0
  local -a opts=(-n -H -E)
  [[ "$mode" == *i* ]] && opts+=(-i)
  if [[ "$mode" == *c* ]]; then
    while IFS= read -r hit; do
      fail "${msg_prefix} $hit (Fix: ${fix_hint})"
    done < <(LC_ALL=C grep "${opts[@]}" -- "$pattern" "$@" 2>/dev/null || true)
  else
    while IFS= read -r hit; do
      fail "${msg_prefix} $hit (Fix: ${fix_hint})"
    done < <(grep "${opts[@]}" -- "$pattern" "$@" 2>/dev/null || true)
  fi
}

check_vendor_leaks_files() {
  local exclude="$1" msg_prefix="$2" icase_re
  local fix_hint="replace with vendor-agnostic capability wording or move harness-specific detail to adapters/<slug>.md"
  shift 2
  (($# > 0)) || return 0
  build_word_vendor_re "$exclude"
  icase_re="$REPLY"
  if [[ "$exclude" != "cursor" ]]; then
    icase_re="${icase_re}|${CURSOR_ICASE_RE}"
  fi
  if [[ -z "$exclude" || -z "${GOOGLE_ALLOWED_SLUGS[$exclude]:-}" ]]; then
    icase_re="${icase_re}|${GOOGLE_ICASE_RE}"
  fi
  batch_grep_fail "ic" "$icase_re" "$msg_prefix" "$fix_hint" "$@"
  if [[ "$exclude" != "cursor" ]]; then
    batch_grep_fail "c" "$CURSOR_CASE_RE" "$msg_prefix" "$fix_hint" "$@"
  fi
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

# shellcheck disable=SC2154  # outside-limit: arrays and constants are populated by scripts/check-prompts.sh before calling validate_isolation: https://www.shellcheck.net/wiki/SC2154
validate_isolation() {
  local f rel slug term standalone_file
  local -A harness_groups=() adapter_groups=()
  local -a portable_files=("${PROMPTS_MD[@]}" "$@")
  local -a non_verbatim_files=("$@") adapter_templates=() model_check_files=()
  for f in "${ALL_MD[@]}"; do [[ "${TASK_FILE_ROLE[$f]:-}" == verbatim ]] || non_verbatim_files+=("$f"); done
  batch_grep_fail "c" "$SHOUTING_RE" "all-caps shouting marker in" "rewrite in lowercase plain imperative with explicit condition/reason" "${non_verbatim_files[@]}"
  check_prompt_text "$SCRIPT_DIR/lib/scan-prompt-prose.awk" "$ROOT_FILE" "$PROMPTS_DIR" "$STARTERS_DIR" "$TASKS_DIRNAME" \
    "$PROMPTS_DIR/$VOCAB_DIRNAME/flows/video-production.md" kernel_starter="${1:+$STARTERS_DIR/engineering-rules.md}" catalog="$CATALOG_FILENAME" "${portable_files[@]}" starter=1 "${STARTER_MD[@]}"
  local -a core_files=("${portable_files[@]}" "${TASK_PROMPT_MD[@]}")
  check_vendor_leaks_files "" "vendor or tool reference in core file" "${core_files[@]}"
  batch_grep_fail "ic" "$STANDALONE_ORG_RE" "org or repository literal in" "parameterize or replace with generic capability wording" "${core_files[@]}" "${ADAPTER_MD[@]}"
  batch_grep_fail "c" "$Q1_ORG_TOOLS_RE" "org-specific tool or config reference in portable prompt" "replace with generic capability terms and keep concrete org CLI syntax in organization overrides/runbooks" "${portable_files[@]}"
  batch_grep_fail "c" "$Q1_VENDOR_TYPES_RE" "vendor SDK or cloud-provider identifier in portable prompt" "replace with capability-oriented generic naming" "${portable_files[@]}"
  batch_grep_fail "c" "$Q1_CLR_TOKENS_RE" "language-specific runtime token in portable prompt" "express as a language-agnostic principle or let downstream consumer linters enforce it" "${portable_files[@]}"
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
    [[ "$rel" == "$CATALOG_FILENAME" ]] && continue
    model_check_files+=("$f")
    if [[ "$rel" == "$ADAPTER_TEMPLATE_FILENAME" ]]; then
      adapter_templates+=("$f")
    else
      slug="${rel%.md}"
      adapter_groups["$slug"]="${adapter_groups[$slug]:+${adapter_groups[$slug]}$'\n'}$f"
    fi
  done
  check_vendor_leaks_files "" "vendor or tool reference in" "${adapter_templates[@]}"
  check_grouped_vendor_leaks "cross-vendor reference in adapter" adapter_groups
  model_check_files+=("${STARTER_FILES[@]}")
  batch_grep_fail "ic" "$MODEL_TOKENS_RE" "static model token in" "replace with capability or reasoning-effort guidance, or omit" "${model_check_files[@]}"
  if [[ -n "$STARTERS_DIR" && -f "$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME" ]]; then
    standalone_file="$STARTERS_DIR/$STANDALONE_UNIVERSAL_FILENAME"
    check_vendor_leaks_files "" "vendor or tool reference in standalone starter" "$standalone_file"
    batch_grep_fail "ic" "$STANDALONE_URL_RE" "external URL in standalone starter" "remove external URLs so standalone starter works offline" "$standalone_file"
    batch_grep_fail "ic" "$STANDALONE_ORG_RE" "org or repository literal in standalone starter" "remove org/repo literals from standalone starter" "$standalone_file"
  fi
  local -a safety_files=("$@" "${ALL_MD[@]}" "${GUIDE_MD[@]}")
  batch_grep_fail "c" "$HOST_PATH_RE" "host filesystem path in" "replace with a repo-relative path or generic placeholder" "${safety_files[@]}"
  if [[ -n "$DENY_FILE" ]]; then
    while IFS= read -r term || [[ -n "$term" ]]; do
      term="${term%$'\r'}"
      [[ -z "$term" || "$term" == \#* ]] && continue
      batch_grep_fail "i" "$term" "deny-file pattern matched in" "remove or anonymize the matched private term" "${safety_files[@]}"
    done <"$DENY_FILE"
  fi
}
