# Deep Research with Adversarial Claim Verification

Conduct multi-angle research from full primary sources, extract atomic falsifiable claims, verify the claims a decision depends on (one check of a primary source, three independent votes when none settles the claim or credible sources contest it), upgrade secondary citations to primary origins, and deliver a decision-ready synthesis with explicit coverage gaps.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/research-topic-verified/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `RESEARCH_QUESTION` | `<state your research question>` | Specific technical, architectural, or strategic question to investigate |
| `DECISION_CONTEXT` | `general evaluation` | Decision, constraints, or audience the synthesis informs |
| `RECENCY_WINDOW` | `current consensus` | `current consensus` or explicit time cutoff such as `last 12 months` or `since 2025` |

## Execution Notes

- **Architecture or technology selection:** Populate `RESEARCH_QUESTION` with the exact comparison, set `DECISION_CONTEXT` to your workload constraints (latency, scale, team size, compliance), and tighten `RECENCY_WINDOW` to `last 12 months` for fast-moving ecosystems.
- **High-stakes due diligence:** Run in an environment with live web search and full-page fetch enabled so the verification and primary-source upgrade stages can inspect specifications, papers, and release notes directly.
