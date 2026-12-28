# Tighten Copywriting

Review all user-facing text across an app or project to remove waffle, folksy filler, and AI-sounding phrasing—making copy direct, concise, product-aligned, and natural.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/tighten-copywriting/prompt.md
```

## Attribution

- **Author:** Dave Jeffery (`@DaveJ`)
- **Date:** 2026-12-08
- **Source:** [x.com/DaveJ/status/2130268202047259113](https://x.com/DaveJ/status/2130268202047259113)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit UI, copy, or docs paths |
| `AUDIENCE` | `product-users` | `product-users` \| `developers` \| `mixed` |
| `OUTPUT_MODE` | `apply` | `read-only` \| `apply` |

## Execution Notes

- **Author tip:** Best run with a model strong at product voice and concise editing to strip overly chatty or folksy UI copy.
