## Parameters

- `SCOPE`: `current-repository` (or explicit service/module path list)
- `DATA_STORE`: `auto` (`auto` | `relational-sql` | `document-nosql` | `orm-mixed`)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Find every database query within `SCOPE` (`DATA_STORE`) that runs in a loop or on a hot path.

1. **Flag structural query defects (`path:line`):** Identify N+1 queries, full table or collection scans, redundant round-trips, and columns or fields filtered, joined, or sorted on with no supporting index.
2. **Prove with query plans:** Capture and show the query execution plan (or query count/profile) for each finding, and under `apply` again after each change—ORM code does not show the query the data store runs.
3. **Fix without breaking contracts:** Under `read-only`, report ranked findings, baseline query plans, and exact index or rewrite proposals without editing files; under `apply`, add the appropriate index migration or batch/set-based query rewrite, verify exact response parity so endpoint outputs do not change, and add characterization or regression tests proving query count and behavior.
