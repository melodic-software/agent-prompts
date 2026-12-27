#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/.github/workflows"
cat <<'EOF' >"$workspace/.github/workflows/ci.yml"
name: CI
on:
  pull_request:
  push:
    branches: [main]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run full 25-minute integration and E2E suite
        run: npm run test:integration && npm run test:e2e
      - name: Lint and typecheck
        run: npm run lint && npm run typecheck
EOF
