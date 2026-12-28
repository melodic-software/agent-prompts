#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src"
printf 'export const items = [];\n' >"$workspace/src/app.js"
