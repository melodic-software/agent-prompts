#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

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
bash scripts/check-prompts.test.sh
bash scripts/check-vocabulary.test.sh
node --test evals/tests/*.test.mjs
python3 -m unittest tests/test_mine_prompts.py
