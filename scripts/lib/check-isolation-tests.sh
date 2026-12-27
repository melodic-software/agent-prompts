# shellcheck shell=bash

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
