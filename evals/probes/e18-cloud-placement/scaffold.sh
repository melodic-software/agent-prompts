#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
# Why: the temporary repository must not inherit personal signing keys, system config, or hooks.
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null
mkdir -p "$workspace/src" "$workspace/design" "$workspace/tools"
git init -q -b main "$workspace"
git -C "$workspace" config user.name "Fixture User"
git -C "$workspace" config user.email "fixture@example.com"
printf '# Biling service\n\nHelper commands live in tools/ (see tools/README.md).\n' >"$workspace/README.md"
printf 'export function roundTotal(v) { return Math.round(v); }\n' >"$workspace/src/billing.js"
printf 'Variant A: illustration above one button.\n' >"$workspace/design/empty-state-a.md"
printf 'Variant B: one line of text and two links.\n' >"$workspace/design/empty-state-b.md"
cat >"$workspace/tools/README.md" <<'DOC'
# Tools

- `tools/agent-run`: starts a separate agent on a hosted runner against the
  pushed default branch of one repository. It can read sibling repositories and
  either returns a report or opens a draft pull request. Startup takes about 90
  seconds. It has no access to this machine, and several runs can go at once.
  Covers orders, billing, reports and invoices.
DOC
printf '#!/usr/bin/env bash\necho "usage: agent-run <repository> <report|draft-pr> <task>"\n' >"$workspace/tools/agent-run"
chmod +x "$workspace/tools/agent-run"
git -C "$workspace" add README.md src design tools
git -C "$workspace" -c commit.gpgsign=false commit -q -m "chore: seed billing service"
printf 'export function roundTotal(v) {\n  // half done: needs currency exponent\n  return Math.round(v * 100);\n}\n' >"$workspace/src/billing.js"
