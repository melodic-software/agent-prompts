# Verification and Quality

Read before designing a test strategy, running local preflight, proving UI behavior, fixing flaky tests, using formal checks, or evaluating AI components.

## Contents

- [Test-Driven Implementation](#test-driven-implementation)
- [Deterministic Toolbelt and CI Discipline](#deterministic-toolbelt-and-ci-discipline)
- [Verification Evidence](#verification-evidence)

## Test-Driven Implementation

- **Use failing-first TDD with criticality-scaled behavioral coverage:** Default to red/green TDD wherever an independent oracle exists (using live, visual, or static checks for spikes, styling, or trivial wiring). Favor behavioral integration, contract, and end-to-end tests over brittle internal unit tests; apply property-based testing, fuzzing, differential, golden/snapshot, or deterministic simulation where they fit. Cover happy, negative/error/unauthorized, and presence/absence paths scaled to criticality.
- **Pin behavior before refactoring and capture every defect:** Write passing characterization tests before refactoring and verify behavioral parity across sibling implementations afterward. For every error, failure, or friction, ask what could have caught it earlier, add that check, and show it fails without the fix.
- **Prove baseline defects and never quarantine flakes:** Verify environment health first so infra outages are not misread as product bugs; never call a failure "pre-existing" without baseline proof, and never silence flakes (fix root cause and stress-verify, move to a deterministic layer, or delete only with equivalent deterministic coverage).
- **Optimize test scope and execution for deterministic speed:** Separate unit (in-memory, ms-scale, zero I/O/network), integration (ephemeral deps), E2E/browser, contract, architecture, and UI component suites, pushing assertions to the lowest proving layer. Use affected-only selection, parallel sharding, caching, and shared immutable fixtures with per-test isolation; replace fixed sleeps and blind polling with injected clocks, explicit barriers, or auto-wait assertions (lint-banning fixed sleeps), never sacrificing accuracy or signal.
- **Use vetted stacks and real ephemeral dependencies:** Respect brownfield suites unless evidence shows migration pays off. Prefer native table-driven matrices, high-diagnostic assertions, composable builders, and ephemeral real dependencies (containers/per-run instances) over mocking DB or broker internals.
- **Enforce non-tautological oracles and hermetic tests:** Derive expected values from independent sources (specs, bug reports, hand-computed examples, external contracts), never copying new output or mirroring production logic. Use AAA/GWT around one SUT with single-invariant naming (`SubjectUnderTest_DoesX_WhenY` or repo style, no `And`/`Or`), delete duplicate tests, keep tests hermetic with zero global bleed, and confirm changed paths run.
- **Use accessibility locators, compile-time refs, and diff-scoped mutation checks:** Locate UI elements accessibility-first (`getByRole` -> `getByLabel` -> `getByText` -> co-located test ID over raw CSS/XPath), replace magic symbol strings with compile-time references, and run diff-scoped mutation testing on changed code to catch weak assertions via surviving productive mutants (discounting equivalent mutants; no whole-repo score gates).

## Deterministic Toolbelt and CI Discipline

- **Rely on sandboxes, hermetic builds, and shrinking ratchets:** Run agent and automation commands in isolated sandboxes with reproducible builds. Verify checkable invariants mechanically (lint, boundaries, complexity, dead code, SAST/SCA, ID referential integrity, zero content titles in paths or code): block new violations and track legacy debt in a shrinking ratchet, leaving nuanced judgment to review.
- **Cover every file type alike:** Give each language and format the same lint, format, type, hook, CI, and test coverage from the shared standards; name each gap.
- **Shift preflight left and verify finished work once:** Before filing, pushing, or opening PRs, run fast local preflight (schema, format, lint, type, contract, targeted tests) and batch fixes before pushing to minimize full CI cycles. When done, prove changed behavior end-to-end once (full suite at most once, leaving broad regressions to CI; re-run only affected checks on edits) and emit `Verification:` (commands, exit codes, counts) plus `NOT CHECKED:` gaps.
- **Order CI fail-fast without lowering the bar:** Gate PRs with seconds-scale static, schema, format, lint, type, and contract checks before heavy builds, E2E, or AI reviews to minimize PR time-to-first-error. Use path-filtered/affected-only PR checks (backed by full-suite runs on the merge queue, default branch, or a schedule), dependency/build/test caching, parallel sharding, and stale-head concurrency cancellation (`cancel-in-progress`), never trading accuracy, signal, or verification confidence for speed.

## Verification Evidence

- **Prove UI behavior visually:** Wait for an explicit readiness marker (never a fixed sleep), then inspect the rendered result alongside console and network errors—a blank frame or failed data fetch behind a rendered shell is a failure. Cover affected viewports, themes, states, and accessibility, scrubbing sensitive data from captures.
- **Judge delegated work by its diff and review high-risk changes independently:** Inspect actual diffs and artifacts rather than worker summaries; never mark a human approval done on pause or an external action done on draft. Have one fresh-context reviewer read finished security-sensitive or hard-to-reverse changes once.
- **Scope claims, vet suppressions, and verify single-source refactors:** Scope verification claims strictly to tested conditions, never weaken acceptance criteria, justify every suppression (prefer suppression linters), and grep the repo after single-source consolidations to confirm only one canonical owner remains.
- **Apply bounded formal methods selectively:** Use design by contract, model checking, or solvers for high-consequence concurrency, distributed protocols, or complex state machines where example tests miss interleavings; keep models synced with code and reproduce every model- or static-found defect against real code.
- **Evaluate AI components across outcomes and execution traces:** When modifying prompts, tools, skills, or models, run representative evals grading both end-to-end outcomes and behavioral execution traces (tool order, clarification on ambiguity, pre-finish checks, grounding, recovery) across repeated trials, starting with sanity bounds and inspecting raw samples, not just aggregates.
