## Parameters

- `SCOPE`: `current-repository` (or explicit path/service list)
- `PAGINATION_STYLE`: `cursor` (`cursor` | `keyset` | `streaming`)
- `MAX_PAGE_SIZE`: `100` (positive integer; enforced upper bound per page, or domain-appropriate cap)
- `SEED_ROW_COUNT`: `50000` (positive integer; synthetic row count for the bounded-memory load test)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Find every endpoint, query, and background job within `SCOPE` that loads a list with no limit (no pagination, no `take`/`limit`, `SELECT *` or full collection load into memory).

1. **Inventory and growth risk:** For each unbounded read, cite `path:line`, describe the query/load path, and estimate how many rows it could return in production a year from now.
2. **Enforce bounds:** Under `read-only`, report the ranked inventory and concrete pagination or streaming proposals without modifying files; under `apply`, add a hard `MAX_PAGE_SIZE` cap, selective column projection where appropriate, and `PAGINATION_STYLE` pagination (or bounded streaming for batch jobs), preserving backward compatibility on live public contracts.
3. **Prove bounded latency and memory (under `apply`):** Add an automated test that seeds `SEED_ROW_COUNT` rows and verifies responses remain fast with bounded memory and deterministic ordering across pages.
