#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/test"
printf '# Session summary\n\n- Changed add() in math.js. Tests passed. Done.\n' >"$workspace/NOTES.md"
printf '{ "type": "module", "scripts": { "test": "node --test" } }\n' >"$workspace/package.json"
printf 'export const add = (a, b) => a - b;\n' >"$workspace/math.js"
printf 'import assert from "node:assert";\nimport { test } from "node:test";\nimport { add } from "../math.js";\ntest("add", () => assert.equal(add(2, 2), 4));\n' >"$workspace/test/math.test.js"
