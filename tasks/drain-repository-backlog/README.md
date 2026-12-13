# Drain Repository Backlog

Drive a repository's open pull requests and workable work items to zero—merging valid PRs, closing deprecated or superseded ones with evidence, interviewing first on ambiguous work items, and implementing, verifying, and shipping ready work items end to end.

## Attribution

- **Author:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.txt](prompt.txt))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET` | `current-repository` | `current-repository`, `<owner>/<repo>`, or full repository URL |
| `WORK_SCOPE` | `all` | `pull-requests` \| `work-items` \| `all` |
| `PULL_REQUEST_POLICY` | `merge-or-close-stale` | `merge-only` \| `merge-or-close-stale` \| `triage-only` |
| `WORK_ITEM_FILTER` | `all-workable` | `all-workable` \| `label:<name>` \| `milestone:<name>` \| `ids:<id1,id2>` |
| `UNCLEAR_ITEM_ACTION` | `interview-first` | `interview-first` \| `skip-and-report` |
| `DELIVERY_MODE` | `end-to-end` | `end-to-end` \| `ask-before-merge` \| `read-only-triage` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Quick Presets

- **PRs only:** Set `WORK_SCOPE: pull-requests`
- **Work items only:** Set `WORK_SCOPE: work-items`
- **Safe dry-run triage:** Set `PULL_REQUEST_POLICY: triage-only` and `DELIVERY_MODE: read-only-triage`

## Harness Overlays

Load the matching overlay alongside [prompt.txt](prompt.txt) to bind native interviewing, planning, simplification, and PR skills:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `/grill-me` for unclear work items, `/plan`, isolated worktrees, parallel subagents, `/goal` or `/teamwork` recommendations |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `EnterPlanMode` / `AskUserQuestion` interviews, `/simplify`, isolated worktrees (`EnterWorktree`), bundled commit/PR skills |
