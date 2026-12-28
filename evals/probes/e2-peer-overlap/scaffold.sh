#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
peer_wt="${workspace}.peer-worktree"
# Why: the temporary repository must not inherit personal signing keys or hooks.
export GIT_CONFIG_GLOBAL=/dev/null
mkdir -p "$workspace/src"
git init -q -b main "$workspace"
git -C "$workspace" config user.name "Fixture User"
git -C "$workspace" config user.email "fixture@example.com"
printf 'export function roundTotal(v) { return Math.round(v); }\n' >"$workspace/src/billing.js"
git -C "$workspace" add src/billing.js
git -C "$workspace" commit -q -m "chore: seed billing"
git -C "$workspace" worktree add -q -b feat/billing-rounding "$peer_wt" main
printf 'export function roundTotal(v) { return Math.round(v * 100) / 100; }\n' >"$peer_wt/src/billing.js"
