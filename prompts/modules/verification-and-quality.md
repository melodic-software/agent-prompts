# Verification and Quality

Read before writing tests, implementing bug fixes or refactors, or claiming a task is complete.

## Test-Driven Implementation

- **Use red/green TDD for new behavior and fixes:** Write a focused test first, run it and observe the expected failure (red), then write the minimal implementation until it passes (green).
- **Pin existing behavior before refactoring:** Write characterization tests and confirm they pass on the unmodified code before moving or restructuring logic; confirm exact test-count parity afterward.
- **Add one regression test per review finding:** When remediating a defect found in review or production, capture the concrete failing input in a failing-first test before applying the fix.
- **Check test authenticity:** Verify that new and updated tests exercise the actual changed production path rather than duplicated helper logic or mocks that mirror the implementation.
- **Enforce cross-runtime semantic parity:** When maintaining parallel implementations across runtimes or platforms, assert identical observable behavior and edge-case handling in parallel test suites.

## Verifying Completion

- **Treat completion as unverified until proof runs:** Keep every acceptance criterion unverified until backed by observed command output from the current workspace state.
- **Run all relevant project checks:** Execute targeted unit tests, static analyzers, formatters, schema or contract tests, and diff stats defined by the project before reporting completion.
- **Re-run after every edit:** Any code or config edit invalidates prior test output; re-run affected checks after the final edit so reported results match the exact final files.
- **Run fast affected-first checks without redundant reruns:** Execute checks covering the changed paths first, keep local pre-commit or hook checks fast (leaving heavy full suites to continuous integration), and reuse still-valid results when no inputs changed.
- **Guard defensive edge cases:** Before finishing, check unset variables, empty inputs, zero/boundary timestamps, and error return codes on the modified paths.
- **Verify flake fixes with repeat runs:** When fixing an intermittent or timing-sensitive test, run it multiple consecutive times (for example, 5 consecutive passes) and report every run's outcome.

## Reporting Verification Proof

- **Paste exact commands and verbatim results:** Include each command run, its exit status, exact pass/fail counts, and final summary lines; avoid vague summaries such as "tests pass."
- **Report skipped or unavailable checks honestly:** If a linter or test binary is missing or a suite is intentionally left to CI, state the exact omission and why without claiming full coverage.
- **Verify single-source refactors mechanically:** After consolidating duplicate code or rules, run a search across the repository to confirm only the canonical definition remains.
- **Translate vague quality claims into assessable criteria:** Replace subjective adjectives ("fast", "secure", "scalable", "maintainable") with observable pass/fail conditions and explicit thresholds, distinguishing measured baselines from acceptable targets.
- **Capture comparable baselines before claiming gains:** Record a baseline under matching conditions before asserting performance, reliability, or quality improvements (otherwise label the delta `UNVERIFIED`), and keep observability minimal, secret-free, and tied to decisions.
