# shellcheck shell=bash

test_engineering_rules_starter() {
  local footer="$1" starter="engineering-rules.md" dir file
  dir="$(run_case_dir engineering-rules)"
  file="$dir/starters/$starter"
  printf '\n- [%s](%s)\n' "$starter" "$starter" >>"$dir/starters/README.md"

  printf 'Use stable names.\n%s' "$footer" >"$file"
  assert_pass "portable $starter with exact task footer" --prompts-dir "$dir/prompts"

  printf 'See https://example.com/rules.md\n%s' "$footer" >"$file"
  assert_fail_match "URL in $starter" "external URL in standalone starter.*$starter.*Fix:" --prompts-dir "$dir/prompts"

  printf 'Follow melodic-software conventions.\n%s' "$footer" >"$file"
  assert_fail_match "org literal in $starter" "org or repository literal in standalone starter.*$starter.*Fix:" --prompts-dir "$dir/prompts"

  printf 'Use Claude.\n%s' "$footer" >"$file"
  assert_fail_match "vendor in $starter" "vendor or tool reference in standalone starter.*$starter.*Fix:" --prompts-dir "$dir/prompts"

  printf 'Use stable names.\n' >"$file"
  assert_fail_match "missing task footer in $starter" "$starter.*exact task footer.*Fix:" --prompts-dir "$dir/prompts"

  printf '%sExtra text.\n' "$footer" >>"$file"
  assert_fail_match "text after task footer in $starter" "$starter.*exact task footer.*Fix:" --prompts-dir "$dir/prompts"
}

test_org_leaks_across_core_and_adapters() {
  local dir
  dir="$(run_case_dir org-leak-prompt-ref)"
  printf '\nSee melodic-software defaults for style.\n' >>"$dir/prompts/references/guide.md"
  assert_fail_match "org literal in prompts/ reference fails" \
    "org or repository literal in" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir org-leak-task-prompt)"
  printf '\nCheck agent-prompts layout before editing.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "repo literal in tasks/*/prompt.md fails" \
    "org or repository literal in" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir org-leak-adapter)"
  printf '\nHosted by melodic-software.\n' >>"$dir/adapters/claude-code.md"
  assert_fail_match "org literal in adapters/*.md fails" \
    "org or repository literal in" \
    --prompts-dir "$dir/prompts"
}

test_raw_base_url_parameterization() {
  local raw_base="$1" repo_root="$2"
  local dir unmodified_dir fork_base="https://raw.githubusercontent.com/example-fork/custom-prompts/main"

  GITHUB_REPOSITORY="example-fork/custom-prompts" \
    assert_pass "unmodified repository passes when GITHUB_REPOSITORY points to a fork" \
    --prompts-dir "$repo_root/prompts" \
    --adapters-dir "$repo_root/adapters" \
    --starters-dir "$repo_root/starters" \
    --tasks-dir "$repo_root/tasks" \
    --guides-dir "$repo_root/guides"

  unmodified_dir="$(run_case_dir raw-base-url-unmodified-fork)"
  GITHUB_REPOSITORY="example-fork/custom-prompts" \
    assert_pass "unmodified fork fixture passes with GITHUB_REPOSITORY auto-detection" \
    --prompts-dir "$unmodified_dir/prompts"

  git -C "$unmodified_dir" init -q
  git -C "$unmodified_dir" remote add origin "https://github.com/example-fork/custom-prompts.git"
  assert_pass "unmodified fork fixture passes with git origin auto-detection" \
    --prompts-dir "$unmodified_dir/prompts"

  assert_fail_match "explicit --raw-base-url strictly rejects mismatched upstream URLs" \
    "raw URL outside" \
    --prompts-dir "$unmodified_dir/prompts" \
    --raw-base-url "$fork_base"

  CHECK_PROMPTS_RAW_BASE_URL="$fork_base" \
    assert_fail_match "explicit CHECK_PROMPTS_RAW_BASE_URL strictly rejects mismatched upstream URLs" \
    "raw URL outside" \
    --prompts-dir "$unmodified_dir/prompts"

  dir="$(run_case_dir raw-base-url-flag)"
  sed -i "s|${raw_base}|${fork_base}|g" \
    "$dir/starters/self-contained.md" \
    "$dir/starters/remote-fetch-task.md" \
    "$dir/tasks/sample-task/README.md"

  assert_fail_match "fork raw URLs fail without parameterization" \
    "raw URL outside" \
    --prompts-dir "$dir/prompts"

  assert_pass "fork raw URLs pass with --raw-base-url flag" \
    --prompts-dir "$dir/prompts" \
    --raw-base-url "$fork_base"

  CHECK_PROMPTS_RAW_BASE_URL="$fork_base" \
    assert_pass "fork raw URLs pass with CHECK_PROMPTS_RAW_BASE_URL env" \
    --prompts-dir "$dir/prompts"

  GITHUB_REPOSITORY="example-fork/custom-prompts" \
    assert_pass "fork raw URLs pass with GITHUB_REPOSITORY fallback" \
    --prompts-dir "$dir/prompts"

  git -C "$dir" init -q
  git -C "$dir" remote add origin "https://github.com/example-fork/custom-prompts.git"
  assert_pass "fork raw URLs pass via git origin remote auto-detection" \
    --prompts-dir "$dir/prompts"
}

test_host_paths_and_private_ips() {
  local dir
  dir="$(run_case_dir host-path-root)"
  printf '\nInspect /root/.ssh/config locally.\n' >>"$dir/prompts/references/guide.md"
  assert_fail_match "/root/ path fails host-path check" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir host-ip-tailscale)"
  printf '\nConnect to 100.64.12.34 for logs.\n' >>"$dir/tasks/sample-task/prompt.md"
  assert_fail_match "Tailscale CGNAT IP fails host-path check" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir host-ip-rfc1918-192)"
  printf '\nLocal endpoint 192.168.1.50:8080.\n' >>"$dir/adapters/claude-code.md"
  assert_fail_match "RFC1918 192.168.x.x IP fails host-path check" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir host-ip-rfc1918-10)"
  mkdir -p "$dir/guides"
  cat >"$dir/guides/README.md" <<'EOF'
# Guides

- [Internal](internal.md)
EOF
  printf '# Internal\n\nCluster host 10.0.4.12 handles builds.\n' >"$dir/guides/internal.md"
  assert_fail_match "RFC1918 10.x.x.x IP in guides fails host-path check" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir host-ip-rfc1918-172)"
  printf '\nProxy 172.16.4.9 forwards traffic.\n' >>"$dir/tasks/sample-task/verbatim.md"
  assert_fail_match "RFC1918 172.16.x.x IP fails host-path check" \
    "host filesystem path" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir host-ip-public-doc-pass)"
  printf '\nDocumentation example IP 203.0.113.10 and version 10.2.3 are allowed.\n' >>"$dir/prompts/references/guide.md"
  assert_pass "RFC 5737 documentation IP and semver string do not false-positive" \
    --prompts-dir "$dir/prompts"
}

test_byte_toc_backtick_chains_and_q1_leaks() {
  local dir long_para
  long_para="$(printf 'detail %.0s' {1..250})"

  dir="$(run_case_dir byte-toc-missing-fail)"
  cat >"$dir/prompts/references/guide.md" <<EOF
# Guide

## Alpha

- ${long_para}

## Beta

- ${long_para}

## Gamma

- ${long_para}
EOF
  assert_fail_match "reference over 4500 bytes with >=3 H2 headings missing TOC fails" \
    "spoke over 4500 bytes with >=3 H2 headings missing TOC.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir byte-toc-present-pass)"
  cat >"$dir/prompts/references/guide.md" <<EOF
# Guide

## Contents

- [Alpha](#alpha)
- [Beta](#beta)
- [Gamma](#gamma)

## Alpha

- ${long_para}

## Beta

- ${long_para}

## Gamma

- ${long_para}
EOF
  assert_pass "reference over 4500 bytes with >=3 H2 headings and Contents TOC passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir byte-toc-cards-readme-exempt)"
  add_cards_fixture "$dir"
  printf '\n## Notes\n\n- %s\n\n## More\n\n- %s\n\n## Extra\n\n- %s\n' "$long_para" "$long_para" "$long_para" >>"$dir/prompts/cards/README.md"
  assert_pass "prompts/cards/README.md over 4500 bytes is exempt from ref/workflow byte TOC rule" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir backtick-spoke-chain-fail)"
  printf '\nConsult %s before editing.\n' "\`workflows/other.md\`" >>"$dir/prompts/references/guide.md"
  assert_fail_match "backticked spoke-to-spoke chain in reference fails" \
    "backticked spoke-to-spoke chain in.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir backtick-non-prompt-md-pass)"
  printf '\nFollow repo %s and %s conventions.\n' "\`AGENTS.md\`" "\`README.md\`" >>"$dir/prompts/references/guide.md"
  assert_pass "backticked AGENTS.md or README.md inside reference does not false-positive" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-org-tool-leak-fail)"
  printf '\nRun %s and check %s.\n' "\`gh preflight peers\`" "\`automation.json\`" >>"$dir/prompts/references/guide.md"
  assert_fail_match "org-specific CLI or automation.json in portable prompt fails" \
    "org-specific tool or config reference in portable prompt.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-cloud-delegate-standalone-backtick-fail)"
  printf '\nOffload batches via %s.\n' "\`cloud-delegate\`" >>"$dir/prompts/references/guide.md"
  assert_fail_match "standalone backticked cloud-delegate before period fails" \
    "org-specific tool or config reference in portable prompt.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-cloud-delegate-standalone-space-fail)"
  printf '\nUse %s for remote work.\n' "\`cloud-delegate\`" >>"$dir/prompts/references/guide.md"
  assert_fail_match "standalone backticked cloud-delegate before space fails" \
    "org-specific tool or config reference in portable prompt.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-vendor-sdk-leak-fail)"
  printf '\nIsolate StripePaymentGateway and S3DocumentStorage in adapters.\n' >>"$dir/prompts/references/guide.md"
  assert_fail_match "vendor SDK symbol in portable prompt fails" \
    "vendor SDK or cloud-provider identifier in portable prompt.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-clr-token-leak-fail)"
  printf '\nReturn ImmutableArray<T> and use %s.\n' "\`nameof\`" >>"$dir/prompts/references/guide.md"
  assert_fail_match "language-specific runtime token in portable prompt fails" \
    "language-specific runtime token in portable prompt.*Fix:" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir q1-card-filename-pass)"
  add_cards_fixture "$dir"
  cat >"$dir/prompts/cards/cloud-delegate.md" <<'EOF'
Keep local sessions thin and offload non-interactive work:

- Dispatch bounded remote runs through the configured delegation seam.
EOF
  printf '| %s | [cloud-delegate.md](cloud-delegate.md) | Cloud delegation | Offload non-interactive work | [ROOT.md](../ROOT.md) |\n' "\`Anytime\`" >>"$dir/prompts/cards/README.md"
  assert_pass "card filename cloud-delegate.md in cards/README.md does not false-positive Q1 check" \
    --prompts-dir "$dir/prompts"
}

test_task_path_variants() {
  local dir target
  for target in '*/verbatim.md' '{slug}/verbatim.md' "\$TASK/verbatim.md" "\${TASK}/verbatim.md" '*' '<slug>' sample-task; do
    dir="$(run_case_dir "task-placeholder-${target//\//-}")"
    printf '\nRead all files under tasks/%s before answering.\n' "$target" >>"$dir/prompts/README.md"
    assert_fail_match "task placeholder $target" "CHK-06.*README.md.*Fix:" --prompts-dir "$dir/prompts"
  done

  dir="$(run_case_dir task-starter)"
  printf '\n- [brief.md](brief.md)\n' >>"$dir/starters/README.md"
  printf 'Read tasks/<slug>/ for context.\n' >"$dir/starters/brief.md"
  assert_fail_match "task directory in unrelated starter" "CHK-06.*brief.md.*Fix:" --prompts-dir "$dir/prompts"

  dir="$(run_case_dir task-example-extra)"
  printf '\nRead tasks/sample-task/verbatim.md\n' >>"$dir/starters/remote-fetch-task.md"
  assert_fail_match "extra capture outside task placeholder" "CHK-06.*remote-fetch-task.md.*Fix:" --prompts-dir "$dir/prompts"
}

test_duplicate_rule_emphasis() {
  local rule="$1" dir
  dir="$(run_case_dir rule-labels)"
  printf '\n- **First:** %s\n' "$rule" >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  printf '\n- **Second:** %s\n' "$rule" >>"$dir/prompts/references/guide.md"
  assert_fail_match "same rule under different labels" "CHK-11.*guide.md.*ROOT.md.*Fix:" --prompts-dir "$dir/prompts"

  dir="$(run_case_dir rule-emphasis)"
  printf '\n%s\n' "$rule" >>"$dir/prompts/ROOT.md"
  sync_fixture_self_contained "$dir"
  printf '\n**%s**\n' "$rule" >>"$dir/prompts/references/guide.md"
  assert_fail_match "fully bolded rule" "CHK-11.*guide.md.*ROOT.md.*Fix:" --prompts-dir "$dir/prompts"
}
