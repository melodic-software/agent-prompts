# Vet Benchmark Claim

Audit a performance number, speedup claim, regression, or benchmark comparison against seven evidence-backed checks — limiter, production tuning, physical limits, errors, interleaved repeatability, end-to-end relevance, and work confirmation — before reporting or acting on it.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/vet-benchmark-claim/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack benchmark-checklist skill](https://github.com/cursor/plugins/blob/main/pstack/skills/benchmark-checklist/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `CLAIM` | `<state exact speedup, regression, or comparison claim>` | Concrete performance claim sentence to test |
| `BENCHMARK_SCOPE` | `current-repository` | `current-repository` or explicit benchmark script/target path |
| `RUNS_PER_SIDE` | `5` | Minimum interleaved alternating runs per side (`>= 5` recommended) |
| `MODE` | `full-vet` | `full-vet` \| `quick-ballpark` |

## Execution Notes

- **Before shipping a PR number or choosing a library:** Run with `MODE: full-vet` and at least 5 interleaved runs per side so untuned defaults, variance noise, or unexecuted lazy work do not masquerade as a speedup.
- **Quick informal sanity check:** Use `MODE: quick-ballpark` only when a rough single-run order-of-magnitude estimate was requested (still verifying error counts and that the work executed inside the timed region); do not use `quick-ballpark` for option selection.
- **Pairing with iterative optimization:** Run this checklist on a hillclimb harness before freezing it so every subsequent keep-or-revert measurement inherits verified error and work-done counts.
