# Audit Unbounded Queries

Find every endpoint, query, and background job that loads unbounded lists into memory without limits or pagination, estimate production growth, enforce bounded cursor/keyset pagination, and verify latency and memory bounds under load.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-unbounded-queries/prompt.md
```

## Attribution

- **Author:** Mohak Bajaj (`@MohakBajaj5`)
- **Date:** 2026-12-11
- **Source:** [x.com/MohakBajaj5/status/2131460104763650538](https://x.com/MohakBajaj5/status/2131460104763650538)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit path/service list |
| `PAGINATION_STYLE` | `cursor` | `cursor` \| `keyset` \| `streaming` |
| `MAX_PAGE_SIZE` | `100` | Positive integer; enforced upper bound per page, or domain-appropriate cap |
| `SEED_ROW_COUNT` | `50000` | Positive integer; synthetic row count for the bounded-memory load test |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
