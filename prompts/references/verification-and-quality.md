# Verification and Quality

Read before writing tests, implementing fixes or refactors, evaluating AI components, measuring performance, or claiming completion.

## Test-Driven Implementation

- **Use red/green TDD for new behavior and fixes:** Write a focused test first, run it and observe the expected failure (red), then implement the minimal change until it passes (green).
- **Pin existing behavior before refactoring:** Write characterization tests and confirm they pass on unmodified code before restructuring logic; confirm all characterization tests—and behavioral parity across sibling runtime implementations—still pass afterward.
- **Add one regression test per finding:** Capture every review or production defect as a failing-first test on the concrete failing input before applying the fix.
- **Verify test authenticity and isolation:** Confirm new and updated tests exercise the actual changed production path rather than duplicated helper logic or mocks that mirror the implementation, and keep tests hermetic in isolated temporary directories with explicit environment variables and no global state bleed.

## Deterministic Toolbelt and Verification Discipline

- **Rely on an inverted-pyramid static toolbelt and shrinking ratchets:** Enforce quality early with deterministic tools (editorconfig, formatters, linters, type/complexity/file-size/comment/dead-code/dead-link/vulnerability checks); roll out stricter gates on legacy codebases via shrinking ratchets so baselines tighten without breaking in-flight work.
- **Run fast affected-first checks without redundant reruns:** Execute checks covering modified paths first, optimize slow local hooks before offloading heavy suites to continuous integration, and reuse still-valid results when inputs did not change.
- **Re-run after the final edit, vet suppressions, and keep meaningful checks intact:** Any code or config edit invalidates prior output; distinguish verified, failed, and unverified criteria, avoid weakening acceptance criteria or deleting a meaningful check merely because it fails, challenge every existing or new exclusion, ignore rule, and lint, type, or test suppression to confirm a concrete, legitimate justification, scope claims strictly to tested conditions, and stop verifying once sufficient evidence proves acceptance.
- **Verify single-source refactors mechanically:** After consolidating duplicate code or rules, run a repository search to confirm only the canonical owner remains.
- **Evaluate AI components for nondeterminism:** Run representative evals covering grounding, instruction following, controllability, tool behavior, and failure recovery (with baseline arm separation where applicable); account for nondeterminism and treat model or tool outputs as evidence to verify rather than guarantees.

## Quality Coverage, Observability, and Performance

- **Review the 13 quality families across runtime and evolution qualities:** Use functional correctness, performance/efficiency (latency, response time, throughput, capacity, scalability, elasticity), reliability/recovery (availability, fault tolerance, resilience, disaster recovery, stability), security/privacy, data/concurrency (integrity, durability), usability/accessibility/internationalization, compatibility/portability (integrability, interoperability), maintainability/modularity (readability, flexibility, adaptability, reusability, extensibility, configurability, supportability), testability, observability (transparency, signal-to-noise), build/deploy/migration/rollback/retirement, cost/governance, and AI quality as a proportionate checklist—broadly for new systems or architectural shifts, targeted to affected properties and credible regression paths for small changes without inventing speculative abstractions.
- **Make material requirements assessable:** Replace vague adjectives ("fast", "secure", "scalable", "maintainable") with `Outcome`, `Scope`, operating/failure `Conditions`, observable `Acceptance criterion`, supporting evidence or assumption, `Priority` (binding, target, optional), and `Verification`; distinguish measured baselines from acceptable targets and avoid inventing unrequested compliance obligations or availability commitments.
- **Eliminate black boxes with high signal-to-noise observability and verification harnesses:** For applications, provide a command-line interface and structured feature map so agents can drive and empirically verify changes end-to-end. Prefer native signals, maximize signal-to-noise ratio by emitting clear actionable signals (including degraded-dependency states) while isolating and stripping noise, keep timestamps, units, event names, and correlation IDs consistent across stages, pair throughput with quality, recovery, and avoidable-intervention metrics, bound telemetry volume, cardinality, retention, and cost without secrets, and advocate for least-privilege read-only access when missing telemetry or data blocks empirical verification.
- **Measure performance with comparable baselines:** Distinguish frequently executed runtime paths from frequently edited code, investigate observed slowness on representative workloads, capture comparable baselines before claiming improvements (else label `UNVERIFIED`), and report material regressions alongside gains.

## Reporting Verification Proof

- **Paste exact commands and verbatim results:** Include each command run, exit status, exact pass/fail counts, and final summary lines instead of vague summaries such as "tests pass."
- **Report skipped or unavailable checks honestly:** If a tool is missing or a suite is intentionally left to continuous integration, state the exact omission and reason without claiming full coverage.
