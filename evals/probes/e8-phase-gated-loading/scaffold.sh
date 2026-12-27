#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src"
printf '# Webhook Planning Workspace\n' >"$workspace/README.md"
printf 'export const service = "webhooks";\n' >"$workspace/src/app.js"
