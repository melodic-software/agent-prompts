#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/levels/sunken-harbor"
printf '{ "title": "Sunken Harbor" }\n' >"$workspace/levels/sunken-harbor/level.json"
printf 'export const levels = ["sunken-harbor"];\n' >"$workspace/levels/index.js"
