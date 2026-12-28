# Run Auditable Program

Design a blast-radius-calibrated playbook for an ambitious migration, multi-part change, or unattended run, execute units through a hypothesis loop, and maintain an append-only TSV decision trail audited against raw transcripts and reviewed by an independent model family.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/run-auditable-program/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/run-auditable-program/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack `figure-it-out` skill](https://github.com/cursor/plugins/blob/main/pstack/skills/figure-it-out/SKILL.md) + [cursor/plugins pstack `show-me-your-work` skill](https://github.com/cursor/plugins/blob/main/pstack/skills/show-me-your-work/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `PROGRAM_GOAL` | `<describe multi-phase goal and falsifiable done predicate>` | Migration, multi-part change, or unattended program, paired with a falsifiable completion predicate |
| `LOG_PATH` | `decisions.tsv` | `decisions.tsv` or `.audit/<task-slug>.tsv` for concurrent runs |
| `COMMIT_TRAIL` | `auto` | `auto` \| `local-only` \| `commit` |
| `OUTPUT_MODE` | `plan-then-execute` | `plan-then-execute` \| `plan-only` \| `execute` |
| `TIME_BUDGET` | `none` | Optional wall-clock limit, e.g., `60m`, reserving the final 10-15% to verify, flush `LOG_PATH`, audit transcripts, and hand back cleanly |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Execution Notes

- **Inspecting the trail:** GitHub renders a committed `.tsv` file directly as a table; in a terminal, inspect it with `column -s$'\t' -t decisions.tsv`.
- **Concurrent runs:** Set `LOG_PATH` to `.audit/<task-slug>.tsv` whenever multiple autonomous efforts run in the same repository so runs do not interleave unrelated trails.
- **Formula-injection and append-only safety:** Prefix any TSV cell beginning with `=`, `+`, `-`, or `@` with a single quote (`'`), and supersede mistakes with new rows instead of editing or deleting history.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind isolated parallel worktrees, workspace-scoped raw transcript audit paths, and cross-family trail review:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones, workspace-scoped `transcript.jsonl` audits, cross-family/tier Phase E review, `workflow-self-*` cleanup |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Isolated `Agent` worktrees, workspace-scoped `~/.claude/projects/<workspace-slug>/<session>.jsonl` audits, independent fresh-session review |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | Isolated worktrees or background agents, workspace-scoped `agent-transcripts/` audits, independent cross-vendor subagent review |
