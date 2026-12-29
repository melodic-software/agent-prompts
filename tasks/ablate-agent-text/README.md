# Ablate Agent Text

Audit agent-facing prose and tool overhead across instructions, rules, skills, ADRs, glossaries, review policies, docs, and MCP servers; convert mechanically enforceable claims into executable code, types, lints, and tests; and run a budget-guarded, blinded, leak-audited ablation evaluation to prove what remaining text earns its context window.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/ablate-agent-text/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/ablate-agent-text/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`); unified with harness/MCP/skills ablation discipline (Patrick C. Toulme)
- **Date:** 2026-12-03 (original post); 2026-12-04 (`pstack` `/no-prose` skill and Eval playbook controls)
- **Source:** [x.com/poteto/status/2128595523787431957](https://x.com/poteto/status/2128595523787431957) and [cursor/plugins pstack `no-prose` skill](https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md) + [Eval playbook](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/eval.md)
- **Mode:** Parameterized universal maintenance core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit repository/path list |
| `SURFACES` | `instructions, scoped-rules, skills, adrs, glossaries, review-policies, docs, mcp-servers` | Comma-separated subset of `instructions`, `scoped-rules`, `skills`, `adrs`, `glossaries`, `review-policies`, `docs`, `mcp-servers` |
| `BUDGET_GUARDRAIL` | `paid-subscription-only` | `paid-subscription-only` \| `owner-approved-spend` |
| `TASK_COUNT` | `1-2` | Positive integer or small range; representative real tasks from the target repository |
| `REPLICATES` | `3` | Positive integer; fresh isolated runs per condition; `>= 3` recommended for median stability |
| `PRUNE_RULE` | `drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions` | Pre-registered numeric or objective decision threshold |
| `CONDITIONS` | `A: full current instructions/skills \| B: domain-only instructions \| C: minimal root instructions only (0 skills/extra docs)` | Ordered ablation arms differing strictly in the text under test |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `draft-pr` \| `apply` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Execution Notes

- **Short-circuit clean repositories:** When zero prose survives Step 2 — or when the only survivors after Step 2 are concise unencodable operational, security, or policy guardrails in a single short file — exit cleanly after Step 2 without spending tokens on an ablation.
- **Budget guardrail & draft PRs:** Keep `BUDGET_GUARDRAIL=paid-subscription-only` by default so multi-replicate evaluations and private-repository checks never incur unapproved pay-as-you-go API or private CI charges. Use `OUTPUT_MODE=draft-pr` when you want verified mechanical cleanups staged for human review before merge.
- **Multi-repository gardening sweeps:** When fanning out across multiple repositories in parallel, parallelize at the repository boundary while keeping each repository's ablation replicates strictly isolated per arm with sanitized workspace names and no shared board across replicates.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind runtime-specific isolation, rule-path parity, transcript auditing, and native skills:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones (avoiding `/swarm` for replicates), `.agents/rules/` parity, local `ablate-agent-text` skill, workspace-scoped transcript audit paths |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `CLAUDE.md` / `.claude/rules/` / `.claude/skills/` inventory, sanitized isolated clones, workspace-scoped `.jsonl` transcript audits, fresh-session blinded judge |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | `.cursor/rules/*.mdc` (`alwaysApply`/`globs`) and `.cursor/skills/` inventory, sanitized isolated worktrees or background agents, workspace-scoped `agent-transcripts/` audits |
