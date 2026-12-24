# Code Review

## Change Packaging and Ergonomics

- Small single-concern diffs
- Stacked diffs and stacked change sets
- Bottom-up stacked-diff mergeability audit
- Atomic commits
- Meaningful commit narratives
- Separating structural tidying from behavioral changes
- Architecture-vs.-implementation review split (design before code)
- Interdiff incremental re-review across revisions
- Structured change explainers (problem, behavior, risk, proof)
- Secret-scrubbed empirical evidence attachments
- Ship / Show / Ask review cadence

## Defect-Focused Critique

- Defect-only adversarial review
- Recall-vs.-precision review calibration
- Re-exposed pre-existing defect elevation
- Spec and contract conformance verification
- Boundary and edge-case hunting
- Off-by-one, null, empty, and timezone checks
- Partial-failure and error-path auditing
- Trust-boundary and fail-open auditing
- Authorization gap and secret-leakage review
- Downstream blast-radius scanning
- Backward-compatibility verification
- Test authenticity verification
- Lint, type, and test suppression vetting
- Layer-accurate fault attribution
- Root-cause finding deduplication across repeated locations
- Prose-vs.-code and metric-vs.-implementation consistency audit
- Fresh-context independent review
- Independent false-positive filtering (exclusions, precedents, confidence)
- Rework regression re-verification

## Review Culture and Governance

- Conventional Comments (`issue:`, `suggestion:`, `question:`, `nit:`)
- Blocking vs. non-blocking comment labels
- Full-fix-only inline code suggestions
- Automation-first style enforcement
- Rubber-stamping (LGTM) anti-pattern
- Bikeshedding (Law of Triviality)
- Nitpick fatigue and review bottlenecks
- Explicit code ownership manifests
- Risk-tiered approval gates
- Review-policy trust boundary (untrusted configs; blocking suppressions)
- Knowledge-sharing bus factor (the smallest number of people whose leaving would stop the work; also called the truck factor)
