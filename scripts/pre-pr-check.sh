#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

check_node_version() {
  local required_raw required_major found_raw found_major
  if [[ ! -r .node-version ]]; then
    echo "pre-pr-check: missing .node-version file at repository root" >&2
    exit 1
  fi
  required_raw="$(tr -d '[:space:]' <.node-version)"
  required_major="${required_raw%%.*}"
  if [[ ! "$required_major" =~ ^[0-9]+$ ]]; then
    echo "pre-pr-check: invalid .node-version value: $required_raw" >&2
    exit 1
  fi
  if ! command -v node >/dev/null 2>&1; then
    echo "pre-pr-check: node not found; activate Node >= ${required_major} (from .node-version: ${required_raw}) before running scripts/pre-pr-check.sh" >&2
    exit 1
  fi
  found_raw="$(node -p 'process.versions.node')"
  found_major="${found_raw%%.*}"
  if [[ ! "$found_major" =~ ^[0-9]+$ ]] || ((found_major < required_major)); then
    echo "pre-pr-check: Node >= ${required_major} required (from .node-version: ${required_raw}), found ${found_raw}; activate Node ${required_major}+ (for example via mise) before running scripts/pre-pr-check.sh" >&2
    exit 1
  fi
}

check_node_version
if [[ "${1:-}" == "--check-env-only" ]]; then
  exit 0
fi

sh_list="$(git ls-files 'scripts/*.sh' 'scripts/lib/*.sh')"
if [[ -z "$sh_list" ]]; then
  echo "pre-pr-check: git ls-files returned no shell scripts" >&2
  exit 1
fi
mapfile -t sh_files <<<"$sh_list"
for f in "${sh_files[@]}"; do
  if [[ -f "$f" ]]; then
    bash -n "$f"
  fi
done

node -e '
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const files = execFileSync("git", ["ls-files", "*.json"], { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter(Boolean);
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  try {
    JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.error("pre-pr-check: invalid JSON in " + file + ": " + error.message);
    process.exitCode = 1;
  }
}
'

bash scripts/check-prompts.sh
bash scripts/pre-pr-check.test.sh
bash scripts/check-prompts.test.sh
bash scripts/check-vocabulary.test.sh
node --test evals/tests/*.test.mjs
python3 -m unittest tests/test_mine_prompts.py

if [[ -d node_modules ]] && command -v npm >/dev/null 2>&1; then
  export NO_UPDATE_NOTIFIER=1 NPM_CONFIG_UPDATE_NOTIFIER=false
  npm run typecheck
  npm --workspace web run test
  npm --workspace cli run test
else
  echo "SKIP: node_modules or npm unavailable; workspace typecheck and web/cli tests skipped (CI runs them)" >&2
fi
