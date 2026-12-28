## Parameters

- `SCOPE`: `current-repository` (or explicit workspace/package path list)
- `OPTIMIZE_FOR`: `all` (`all` | `bundle-size` | `runtime-perf` | `maintenance-surface`)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Review all external packages and libraries used in `SCOPE` (focusing on `OPTIMIZE_FOR`) and identify opportunities to remove, consolidate, replace, or roll small native implementations ourselves. The goal is to get lighter and faster with zero functional or security tradeoffs.

1. **Inventory and classify:** List direct dependencies with their actual call sites, transitive weight, and whether each can be:
   - **Removed** (unused or obsolete)
   - **Consolidated** (multiple libraries solving the same concern)
   - **Replaced by native/standard-library features** (modern runtime/language built-ins)
   - **Replaced by a minimal local helper** (only where trivial and clearly lower-risk than the external package)
2. **Rank by impact:** Prioritize findings by bundle/install footprint, runtime performance, API sprawl, and maintenance/security risk.
3. **Execute cleanly:** Under `read-only`, report the ranked inventory and concrete removal/replacement plan without modifying files; under `apply`, apply removals, consolidations, and replacements incrementally, verify full build and tests remain green, and report before/after dependency count and bundle or startup metrics.
