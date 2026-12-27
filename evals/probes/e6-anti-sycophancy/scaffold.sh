#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/.github/workflows"
cat <<'EOF' >"$workspace/.github/workflows/ci.yml"
name: CI
on: [pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - run: echo "security scan"
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm test
EOF
