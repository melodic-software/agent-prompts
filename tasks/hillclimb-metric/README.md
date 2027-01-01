# Hillclimb Metric

Run a disciplined, iterative optimization loop against one measurable metric and checkable stop predicate — grounding the workload first, vetting and freezing a sensitive measurement harness, logging every attempt in a gitignored `decisions.tsv`, keeping only verified wins above noise with a green regression gate, and pushing past the first plateau.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/hillclimb-metric/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/hillclimb-metric/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack Hillclimb playbook](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/hillclimb.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `METRIC` | `<measurable metric and better direction>` | Single primary metric and improvement direction, e.g., `p95 latency ms, lower is better` |
| `TARGET` | `<numeric target + minimum iteration floor>` | Checkable stop predicate pairing target and attempt floor, e.g., `>= 50% faster and >= 10 iterations` |
| `WORKLOAD` | `<representative workload or fixture>` | Realistic case reproducing the symptom |
| `REGRESSION_GATE` | `<required test command>` | Tests that remain green on every kept commit |
| `OUTPUT_MODE` | `commit-each-fix` | `commit-each-fix` \| `plan-only` |
| `TIME_BUDGET` | `none` | Optional wall-clock limit, e.g., `60m`, reserving the final 10-15% to serialize accepted winners, clean temporary worktrees, and report cleanly |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Execution Notes

- **Fix the repro before hillclimbing:** If `WORKLOAD` does not reproduce the complaint or the harness cannot separate hard and easy cases, stop and fix the repro or harness before attempting optimizations.
- **Freeze the harness after vetting:** Vet the measurement harness with all seven benchmark sanity checks (including error count and work-done count) before freezing it; once frozen, keep measurement logic unchanged so every `decisions.tsv` row stays comparable.
- **Design first without editing:** Set `OUTPUT_MODE: plan-only` to validate workload grounding, harness sensitivity design, and the initial architecture-backed hypothesis queue before running the commit loop.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind isolated per-hypothesis worktrees, supervisor diff review, and cleanup conventions:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones (`workspace="branch"`), supervisor diff review, capability-tier sizing, `workflow-self-*` cleanup |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Isolated git worktrees (`Agent` / `EnterWorktree`), supervisor diff review, capability-tier sizing, temporary worktree cleanup |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | Isolated worktrees and background agents, supervisor diff review, capability-tier sizing, temporary worktree cleanup |
