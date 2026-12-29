# Testing

## Test Quality Pillars

- Four unit-testing pillars (protection against regressions, resistance to refactoring, fast feedback, maintainability)
- Classical vs. London testing schools (Detroit vs. Mockist)
- Observable behavior and final-state assertions
- Eliminating tautological and change-detector tests
- Positive control vs. negative control (a case that must set off a check vs. one that must not; until the first is caught, silence proves nothing)
- Independent test oracles
- Reference implementation (a trusted version of a method or standard that shows the correct behavior, to check other versions against; it need not be fit to ship)
- Hindcast / backtest (a forecast or simulation is run on a past event and checked against what happened; a case it was tuned on proves little)
- Humble Object pattern
- Unit, integration, and end-to-end test scopes
- Test size taxonomy (small, medium, large resource boundaries)
- Test Pyramid, Testing Trophy, and Testing Honeycomb
- Regression gates
- Executable architecture tests and evolutionary fitness functions

## Test Doubles

- Test double taxonomy (dummy, stub, spy, mock, fake)
- Managed vs. unmanaged out-of-process dependencies
- Ephemeral containerized dependencies for real-infrastructure integration tests

## Characterization Testing

- Characterization tests (pinning legacy behavior)
- Approval testing and scrubbed golden / snapshot tests

## Contract Testing

- Consumer-driven contract testing and provider verification
- Schema evolution compatibility (backward, forward, full, transitive)

## Test-Driven Craft

- Red-green-refactor TDD rhythm
- Triangulation (generalizing from concrete examples)
- Obvious implementation vs. fake-it-until-you-make-it
- Arrange-Act-Assert / AAA and Given-When-Then
- System Under Test / SUT behavioral specification naming
- Parameterized and table-driven tests
- Expressive high-diagnostic assertions
- Test data builders and Object Mothers
- Paired positive/negative and presence/absence coverage

## Test Hermeticity

- Shared fixture lifecycle with per-test state isolation
- Deterministic async synchronization (virtual clocks, explicit barriers, auto-waiting assertions)
- Hermetic isolation (seeded RNG, ephemeral ports)
- Isolated temporary directories and clean environment variables

## QA Test Design

- Test as you fly (test the thing the way it will really be used; each difference from real use is a risk to list and to check another way)
- Envelope expansion / build-up approach (start at a proven condition, then add speed, load, or freedom in small steps; check each result before the next)
- Session-Based Test Management / SBTM exploratory charters
- Equivalence partitioning and boundary-value analysis
- Challenge set (a few hard cases, each made to probe one known difficulty, show what breaks; a random sample is still needed to predict normal results)
- Pairwise and t-wise combinatorial covering arrays (test every pair or triple of options, not every mix; pairs alone miss faults that need three or more)
- State-transition and decision-table test design
- Branch and MC/DC coverage over raw line coverage
- Meszaros test smells (Mystery Guest, Fragile Test, Assertion Roulette)
- Defect escape rate and release-quality telemetry
- Bug-bar triage (severity vs. priority classification)
- Remote-control driver (a program outside the one under test that presses its keys and reads its state)

## Suite Flake Hygiene

- Async race conditions and shared mutable state flakes
- Wall-clock, timezone drift, and port contention flakes
- Unordered collection assertions
- Test-order dependency detection
- Randomized test-order execution
- Flaky-test quarantine vs. root-cause remediation (a flaky test still runs but blocks nobody, which hides its signal, vs. the cause is found and repaired)
- Empirical flake stress verification (repeated, parallel, and shuffled runs)
- Fixed-sleep and timeout-padding anti-patterns
- Diff-scoped and affected-first test selection

## Agent-Driven Verification

- Repo-local Feature Maps (per-flow materialized memory of entry paths, controls, and expected outcomes)
- Thin app-control and drive-and-capture verification harnesses
- Observable end-state and side-effect proof artifacts
- Live Feature Map drift maintenance without regression-masking
- Visual liveness invariants (non-blank rendered frame, zero console, network, or GPU errors)
- Static screenshot vs. runtime execution proof (a still frame shows appearance only and does not prove live execution, state transitions, or zero console, network, or GPU errors)
