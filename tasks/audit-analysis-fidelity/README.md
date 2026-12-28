# Audit Analysis Fidelity

Run a strictly read-only epistemic audit comparing prose claims, summary tables, and rendered charts against their generating code and raw printed outputs to catch mislabeled numbers, broken universal quantifiers, stale prose, and fabricated steps.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-analysis-fidelity/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_ARTIFACTS` | `reports, notebooks, and benchmark summaries in scope` | Explicit report, notebook, figure, or benchmark paths to audit |
| `MAX_FINDINGS` | `10` | Positive integer cap on deduplicated root-cause findings |
| `OUTPUT_MODE` | `read-only` | `read-only` |

## Execution Notes

- **Pre-publication report or benchmark check (default):** Run with defaults to verify every claim, summary table, and chart in the current analysis directory against the scripts and raw outputs that produced them.
- **Focused notebook or paper audit:** Set `TARGET_ARTIFACTS` to the exact report, notebook, and figure paths you want checked before sharing conclusions externally.
- **Executive top-issues pass:** Lower `MAX_FINDINGS` (for example, `5`) to surface only the highest-impact epistemic discrepancies first.
