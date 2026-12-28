## Parameters

- `SCOPE`: `current-repository` (or explicit test directory/suite list)
- `OUTPUT_MODE`: `apply` (`read-only` | `apply`)

## Prompt

Audit the test suite in `SCOPE` and delete low-value tests. Do not rewrite low-value tests—delete them under `apply`, or list every deletion candidate with `path:line` without editing files under `read-only`.

- **Targets:** Brittle snapshots, "renders without crashing" smoke stubs, static copy or CSS class-name checks, "was it called" mock-wiring assertions without observable behavior proof, over-mocked tautological tests, tests of trivial getters/wiring, and duplicate tests covering the same path.
- **Survival rule:** For each remaining test, name the specific regression or bug it would catch. If you cannot name one, delete it (or flag it for deletion under `read-only`).
- **Proof:** Under `apply`, run the test suite before and after and report verbatim before/after test count, pass status, and runtime; under `read-only`, run it once and report the baseline.
