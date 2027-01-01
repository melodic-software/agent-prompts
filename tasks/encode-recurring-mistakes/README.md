# Encode Recurring Mistakes

Mine recurring repository mistakes from git history, reverts, PR review comments, agent instruction files, and workaround comments, and eliminate each mistake class at the highest enforceable tier—architecture, types/lints/CI, behavioral tests, and docs strictly last.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/encode-recurring-mistakes/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack correct skill](https://github.com/cursor/plugins/blob/main/pstack/skills/correct/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit directory/module list |
| `HISTORY_WINDOW` | `last-50-commits-and-recent-prs` | Commit range, PR window, or review history scope |
| `MIN_OCCURRENCES` | `2` | Positive integer; minimum repeated occurrences to count as a mistake class |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `commit-each-fix` |

## Execution Notes

- **Pair with top-down prose pruning:** Combine this bottom-up mistake-encoding sweep with [ablate-agent-text](../ablate-agent-text/README.md) during recurring repository gardening—`encode-recurring-mistakes` converts newly observed failure modes into architecture, types, lints, and tests, while `ablate-agent-text` prunes stale or unproven agent prose once checks hold.
- **Audit first, then commit in isolation:** Run with defaults (`OUTPUT_MODE: read-only`) to inspect evidence and chosen tiers across `HISTORY_WINDOW`, then switch to `OUTPUT_MODE: commit-each-fix` to land the highest-frequency classes as isolated, failure-proven commits.
