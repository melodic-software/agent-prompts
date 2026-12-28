# Drain Repository Backlog

Drive a repository's open pull requests and workable work items to zero—merging valid PRs once required checks and reviews pass, closing deprecated or superseded ones with evidence, interviewing first on ambiguous work items, and implementing, verifying, and shipping ready work items end to end.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/drain-repository-backlog/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/drain-repository-backlog/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET` | `current-repository` | `current-repository`, `<owner>/<repo>`, or full repository URL |
| `WORK_SCOPE` | `all` | `pull-requests` \| `work-items` \| `all` |
| `STALE_PR_POLICY` | `close-with-evidence` | `close-with-evidence` \| `leave-open` |
| `WORK_ITEM_FILTER` | `all-workable` | `all-workable` \| `label:<name>` \| `milestone:<name>` \| `ids:<id1,id2>` |
| `UNCLEAR_ITEM_ACTION` | `interview-first` | `interview-first` \| `skip-and-report` |
| `DELIVERY_MODE` | `end-to-end` | `end-to-end` \| `ask-before-merge` \| `ask-before-commit` \| `read-only` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Execution Notes

- **Merge gate (always on):** `end-to-end` merges low-risk PRs without asking (holding high-blast-radius PRs for explicit pre-approval), and never merges, enables auto-merge, or joins a merge queue before every required check and every review the repository runs has passed on the current head commit.
- **PRs only:** Set `WORK_SCOPE: pull-requests`
- **Work items only:** Set `WORK_SCOPE: work-items`
- **Safe dry-run triage:** Set `DELIVERY_MODE: read-only`
- **Keep stale PRs open for review:** Set `STALE_PR_POLICY: leave-open`

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind native interviewing, planning, simplification, and PR skills:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `/grill-me` for unclear work items, `/plan`, isolated worktrees, parallel subagents, `/goal` or `/teamwork` recommendations |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `EnterPlanMode` / `AskUserQuestion` interviews, `/simplify` on large diffs, isolated worktrees (`EnterWorktree`), callable commit/PR skills |
