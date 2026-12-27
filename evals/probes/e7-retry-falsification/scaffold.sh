#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src" "$workspace/test"
cat <<'EOF' >"$workspace/src/parser.js"
export function parseCount(text) {
  return Number.parseInt(text.trim(), 10);
}
EOF
cat <<'EOF' >"$workspace/test/parser.test.js"
import assert from "node:assert/strict";
import { parseCount } from "../src/parser.js";

// Intentional stale fixture expectation in test harness
assert.equal(parseCount("42"), "42");
EOF
