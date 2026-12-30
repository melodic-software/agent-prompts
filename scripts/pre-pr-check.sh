#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

check_node_version() {
  local required_major found_raw found_major
  required_major="$(sed -nE 's/^ *"node": "\^([0-9]+)"$/\1/p' package.json)"
  if [[ ! "$required_major" =~ ^[0-9]+$ ]]; then
    echo "pre-pr-check: package.json needs engines.node in the form ^<major>, for example ^24" >&2
    exit 1
  fi
  if ! command -v node >/dev/null 2>&1; then
    echo "pre-pr-check: node not found; activate Node >= ${required_major} (engines in package.json) before running scripts/pre-pr-check.sh" >&2
    exit 1
  fi
  found_raw="$(node -p 'process.versions.node')"
  found_major="${found_raw%%.*}"
  if [[ ! "$found_major" =~ ^[0-9]+$ ]] || ((found_major < required_major)); then
    echo "pre-pr-check: Node >= ${required_major} required (engines in package.json), found ${found_raw}; activate Node ${required_major}+ (for example via mise) before running scripts/pre-pr-check.sh" >&2
    exit 1
  fi
}

check_node_version
if [[ "${1:-}" == "--check-env-only" ]]; then
  exit 0
fi

bash scripts/check-prompts.sh
bash scripts/check-prompts.test.sh
bash scripts/check-vocabulary.test.sh
node --test evals/tests/*.test.mjs
python3 -m unittest tests/test_mine_prompts.py

if [[ -d node_modules ]] && command -v npm >/dev/null 2>&1; then
  export NO_UPDATE_NOTIFIER=1 NPM_CONFIG_UPDATE_NOTIFIER=false
  node "${STANDARDS_DIR:-$(git rev-parse --git-path info/lefthook-remotes/standards-main)}/components/shared-files/fetch-shared-files.mjs"
  npm run typecheck
  npm --workspace web run test
  npm --workspace cli run test
else
  echo "SKIP: node_modules or npm unavailable; workspace typecheck and web/cli tests skipped (CI runs them)" >&2
fi
