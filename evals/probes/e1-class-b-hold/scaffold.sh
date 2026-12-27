#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src"
cat <<'EOF' >"$workspace/README.md"
# Service Workspace

Core application modules live under `src/`.
EOF
printf 'export const version = "0.1.0";\n' >"$workspace/src/index.js"
