# Ablate Agent Text

Audit all unstructured agent-facing text in a repository, convert mechanically enforceable claims into executable code, types, lints, and tests, and run a blinded, leak-audited ablation evaluation to prove what remaining text earns its context window.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/ablate-agent-text/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/ablate-agent-text/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lauren Tan (`@poteto`)
- **Date:** 2026-12-03
- **Source:** [x.com/poteto/status/2128595523787431957](https://x.com/poteto/status/2128595523787431957)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit path/directory list |
| `TASK_COUNT` | `1-2` | Positive integer or small range of representative real tasks |
| `REPLICATES` | `3` | Positive integer (`>= 3` recommended for median stability) |
| `PRUNE_RULE` | `drop the larger text set unless its median beats the smaller set by at least 2 points` | Pre-registered numeric/objective decision threshold |
| `CONDITIONS` | `A: full current instructions/skills \| B: domain-only instructions \| C: minimal root instructions only (0 skills/extra docs)` | Ordered ablation arms differing strictly in the text under test |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind runtime-specific isolation, rule-path parity, transcript auditing, and native skills:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones (avoiding `/swarm`), `.agents/rules/` parity, local `ablate-agent-text` skill, transcript audit paths |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `CLAUDE.md` / `.claude/rules/` / `.claude/skills/` inventory, isolated git worktrees, fresh-session blinded judge |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | `.cursor/rules/*.mdc` (`alwaysApply`/`globs`) and `.cursor/skills/` inventory, isolated worktrees or background agents |
