## Parameters

- `SCOPE`: `current-repository` (or explicit test suite/directory list)
- `TOP_N`: `15` (positive integer; number of slowest tests or test files to profile first)
- `OUTPUT_MODE`: `apply` (`read-only` | `apply`)

## Prompt

Profile the test suite in `SCOPE` and identify the `TOP_N` slowest, heaviest tests, why they are slow, and what concrete behavior or invariant each one protects.

1. **Measure baseline first:** Run the suite with per-test timing output and capture comparable baseline durations.
2. **Classify each slow test (`path:line`):** State its measured duration, root cause of slowness (redundant setup/teardown, sleeps/polling, heavy fixtures, serial execution, unshared harnesses, oversized data), and whether its signal is high or redundant/tautological.
3. **Prune or optimize:** Under `read-only`, report the baseline timings, classifications, and exact deletion or optimization proposals without editing files; under `apply`, delete clearly low-signal or redundant tests and make valuable tests lighter and faster without weakening assertions, correctness, or invariant enforcement.
4. **Prove improvement (under `apply`):** Re-run the full suite and report verbatim before/after timings and pass counts.
