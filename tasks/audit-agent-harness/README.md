# Audit Agent Harness

Audit agent instructions, skills, tool definitions, and runtime harness code against ten frontier unhobbling anti-patterns—distinguishing justified safety or quality boundaries from obsolete scaffolding, checking unattended problem-reporting channels, and verifying proposed removals with before/after score and cost evaluations.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-agent-harness/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-agent-harness/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lance Martin
- **Date:** 2026-12-08
- **Source:** [claude.dev Unhobbling Agent Harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit repository, prompt/skill directory, or harness codebase path list |
| `AUDIT_SURFACE` | `both` | `prompts` \| `harness` \| `both` |
| `UNATTENDED_RUNS` | `auto` | `auto` \| `yes` \| `no` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Execution Notes

- **Full instruction and harness audit (default):** Run with `AUDIT_SURFACE: both` and `OUTPUT_MODE: read-only` to inspect prompts, skills, tool schemas, loop code, budgets, and telemetry without modifying tracked files.
- **Instructions and skills only:** Set `AUDIT_SURFACE: prompts` when auditing a repository's standing instruction files and skills without custom runtime harness code.
- **Custom runtime harness only:** Set `AUDIT_SURFACE: harness` and `UNATTENDED_RUNS: yes` to focus on verification gates, tool sprawl, sub-agent mandates, token/time signals, and unattended problem-reporting channels.
- **Apply unhobbling fixes with eval proof:** Set `OUTPUT_MODE: apply` only when you have representative tasks or checks ready to compare before/after score and cost.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind built-in prompt and harness audit commands:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `/doctor prompt-audit`, `/claude-api prompt-audit`, `/claude-api harness-audit`, native completion gates (`/goal`), `EnterWorktree` |
