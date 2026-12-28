# Execute Vocabulary Backlog

Turn any set of domain vocabulary slices (or selected sections) into an evidence-based, impact-ranked, durable delivery backlog—running a focused single-agent read-only pass by default (fanning out per slice only when volume exceeds one context window), synthesizing findings into file-disjoint vertical tracks, and optionally draining them wave by wave across local or cloud agent sessions.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Prompts base: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/execute-vocabulary-backlog/prompt.md

## Overrides

- `VOCABULARY_REFS`: `<one or more vocabulary slice raw URLs or paths under the supplied Prompts base, selected ## sections, or inline term lists>`
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | Target repository, directory, UI surface, or artifact scope |
| `VOCABULARY_REFS` | `<required>` | One or more vocabulary slice raw URLs or paths under the supplied `Prompts base`, selected `##` sections, or inline term lists |
| `TRACKER_MODE` | `issue-tracker` | `issue-tracker` \| `local-json` \| `chat-checklist` |
| `EXECUTION_MODE` | `audit-and-plan` | `audit-and-plan` \| `end-to-end-waves` |
| `DESIGN_SYSTEM_POSTURE` | `align-brownfield` | `align-brownfield` \| `challenge-greenfield` |
| `TIME_BUDGET` | `none` | Optional wall-clock limit, e.g., `45m`, reserving the final 10-15% to flush durable tracker state, progress log, and handoff summary |

## Execution Notes

- **Cloud or multi-PR workflows (`TRACKER_MODE: issue-tracker`):** Creates one Parent Epic with atomic Sub-Issues scoped by file-disjoint vertical track (never one issue per bullet term), enabling async cloud agents and parallel reviewable PRs.
- **Local multi-session runs (`TRACKER_MODE: local-json`):** Persists a structured JSON inventory (`status` + `evidence`) plus an append-only progress log so fresh agent sessions resume cleanly across context resets without corrupting freeform checkboxes.
- **Harness-agnostic delegation:** Avoids tool-specific syntax in `prompt.md`; the orchestrator uses whichever native parallel mechanism (subagents, swarms, dynamic workflows, or sequential fresh sessions) the active runtime provides.
