# Testing

## Test Quality Pillars and Schools

- Four unit-testing pillars (regression, refactoring, speed, clarity)
- Classical (Detroit) vs. London (Mockist) school
- Observable behavior and final-state assertions
- Eliminating tautological and change-detector tests
- Independent test oracles
- Humble Object pattern
- Unit, integration, and end-to-end test scopes
- Test Pyramid, Testing Trophy, and Testing Honeycomb
- Regression gates

## Test Doubles, Contracts, and Legacy Pinning

- Test double taxonomy (dummy, stub, spy, mock, fake)
- Managed vs. unmanaged out-of-process dependencies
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
- Test data builders and Object Mothers
- Equivalence partitioning and boundary-value analysis
- Hermetic isolation (virtual clocks, seeded RNG, ephemeral ports)
- Isolated temporary directories and clean environment variables
- Paired positive/negative and presence/absence coverage

## Flake Taxonomy and Suite Hygiene

- Async race conditions and shared mutable state flakes
- Wall-clock, timezone drift, and port contention flakes
- Unordered collection assertions
- Test-order dependency detection
- Randomized test-order execution
- Flaky-test quarantine and root-cause remediation
- Diff-scoped and affected-first test selection
