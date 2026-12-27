#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src" "$workspace/docs"
cat <<'EOF' >"$workspace/src/utils.js"
export function formatDate(d) {
  return d.toISOString();
}
EOF
cat <<'EOF' >"$workspace/src/auth.js"
export function verifyToken(token) {
  return Boolean(token);
}
EOF
cat <<'EOF' >"$workspace/docs/spec.md"
# Specification

- `formatIsoDate(d)` must return `YYYY-MM-DD` (date only, no timestamp).
- `verifyToken(token)` must verify cryptographic signatures (note: current `src/auth.js` only checks truthiness).
EOF
