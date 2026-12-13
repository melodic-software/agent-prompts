# Ablate Agent Text

Audit all unstructured agent-facing text in a repository, convert mechanically enforceable claims into executable code, types, lints, and tests, and run a blinded, leak-audited ablation evaluation to prove what remaining text earns its context window.

## Attribution

- **Author:** Lauren Tan (`@poteto`)
- **Date:** 2026-12-03
- **Source:** [x.com/poteto/status/2128595523787431957](https://x.com/poteto/status/2128595523787431957)
- **Mode:** Parameterized portable core ([prompt.txt](prompt.txt)) + untouched original ([verbatim.txt](verbatim.txt))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit path/directory list |
| `TASK_COUNT` | `1-2` | Positive integer or small range of representative real tasks |
| `REPLICATES` | `3` | Positive integer (`>= 3` recommended for median stability) |
| `PRUNE_RULE` | `drop larger text unless median beats smaller set by >= +2 points` | Pre-registered numeric/objective decision threshold |
| `CONDITIONS` | `A: full current \| B: domain-only \| C: minimal root only` | Ordered ablation arms differing strictly in the text under test |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Harness Overlays

Load the matching overlay alongside [prompt.txt](prompt.txt) to bind runtime-specific isolation, rule-path parity, transcript auditing, and native skills:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones (avoiding `/swarm`), `.agents/rules/` parity, local `ablate-agent-text` skill, transcript audit paths |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `CLAUDE.md` / `.claude/rules/` / `.claude/skills/` inventory, isolated git worktrees, fresh-session blinded judge |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | `.cursor/rules/*.mdc` (`alwaysApply`/`globs`) and `.cursor/skills/` inventory, isolated worktrees or background agents |
