# Audit Hot-Path Queries

Find every database query executed inside loops or on hot paths, flag N+1 queries, full table scans, and unindexed filter/sort columns, prove improvements with before/after query plans, and preserve exact endpoint behavior.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-hot-path-queries/prompt.md
```

## Attribution

- **Author:** Mohak Bajaj (`@MohakBajaj5`)
- **Date:** 2026-12-07
- **Source:** [x.com/MohakBajaj5/status/2129862905990619158](https://x.com/MohakBajaj5/status/2129862905990619158)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit service/module path list |
| `DATA_STORE` | `auto` | `auto` \| `relational-sql` \| `document-nosql` \| `orm-mixed` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
