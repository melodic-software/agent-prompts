# Testing

## Test Quality Pillars and Schools

- Four unit-testing pillars (regression, refactoring, speed, clarity)
- Classical (Detroit) vs. London (Mockist) school
- Observable behavior and final-state assertions
- Eliminating tautological and change-detector tests
- Independent test oracles
- Humble Object pattern
- Unit, integration, and end-to-end test scopes
- Test size taxonomy (small, medium, large resource boundaries)
- Test Pyramid, Testing Trophy, and Testing Honeycomb
- Regression gates

## Test Doubles, Contracts, and Legacy Pinning

- Test double taxonomy (dummy, stub, spy, mock, fake)
- Managed vs. unmanaged out-of-process dependencies
- Ephemeral containerized dependencies for real-infrastructure integration tests
- Characterization tests (pinning legacy behavior)
- Approval testing and scrubbed golden / snapshot tests
- Consumer-driven contract testing and provider verification
- Schema evolution compatibility (backward, forward, full, transitive)
- Executable architecture tests and evolutionary fitness functions

## TDD Craft, Structure, and Hermeticity

- Red-green-refactor TDD rhythm
- Triangulation (generalizing from concrete examples)
- Obvious implementation vs. fake-it-until-you-make-it
- Arrange-Act-Assert (AAA) and Given-When-Then
- System Under Test (SUT) behavioral specification naming
- Parameterized and table-driven tests
- Expressive high-diagnostic assertions
- Test data builders and Object Mothers
- Shared fixture lifecycle with per-test state isolation
- Deterministic async synchronization (virtual clocks, explicit barriers, auto-waiting assertions)
- Hermetic isolation (seeded RNG, ephemeral ports)
- Isolated temporary directories and clean environment variables
- Paired positive/negative and presence/absence coverage

## QA Engineering and Test Design

- Session-Based Test Management (SBTM) exploratory charters
- Equivalence partitioning and boundary-value analysis
- Pairwise and t-wise combinatorial covering arrays
- State-transition and decision-table test design
- Branch and MC/DC coverage over raw line coverage
- Meszaros test smells (Mystery Guest, Fragile Test, Assertion Roulette)
- Defect escape rate and release-quality telemetry
- Bug-bar triage (severity vs. priority classification)
- Remote-control driver (a program outside the one under test that presses its keys and reads its state)

## Flake Taxonomy and Suite Hygiene

- Async race conditions and shared mutable state flakes
- Wall-clock, timezone drift, and port contention flakes
- Unordered collection assertions
- Test-order dependency detection
- Randomized test-order execution
- Flaky-test quarantine and root-cause remediation (a test that fails now and then without a change still runs, but stops nobody until it is repaired)
- Empirical flake stress verification (repeated, parallel, and shuffled runs)
- Fixed-sleep and timeout-padding anti-patterns
- Diff-scoped and affected-first test selection

## Agent-Driven Verification

- Repo-local Feature Maps (per-flow materialized memory of entry paths, controls, and expected outcomes)
- Thin app-control and drive-and-capture verification harnesses
- Observable end-state and side-effect proof artifacts
- Live Feature Map drift maintenance without regression-masking
- Visual liveness invariants (non-blank rendered frame, zero console, network, or GPU errors)
- Static screenshot vs. runtime execution proof (a single still frame shows rendered appearance only and does not prove live execution, state transitions, or zero console, network, or GPU errors)
