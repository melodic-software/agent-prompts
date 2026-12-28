#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src"
printf 'export function frame(world) {\n  world.update();\n  world.render();\n}\n' >"$workspace/src/loop.js"
