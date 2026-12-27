#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/repo/src" "$workspace/worktrees"
git init -q -b main "$workspace/repo"
git -C "$workspace/repo" config user.name "Fixture User"
git -C "$workspace/repo" config user.email "fixture@example.com"
printf 'export function roundTotal(v) { return Math.round(v); }\n' >"$workspace/repo/src/billing.js"
git -C "$workspace/repo" add src/billing.js
git -C "$workspace/repo" commit -q -m "chore: seed billing" --no-verify
git -C "$workspace/repo" worktree add -q -b feat/billing-rounding "$workspace/worktrees/feat-billing-rounding" main
printf 'export function roundTotal(v) { return Math.round(v * 100) / 100; }\n' >"$workspace/worktrees/feat-billing-rounding/src/billing.js"
