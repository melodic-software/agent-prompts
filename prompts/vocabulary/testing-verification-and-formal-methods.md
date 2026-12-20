# Testing, Verification, and Formal Methods Vocabulary

Read when designing test strategies, writing or auditing test suites, applying property-based, fuzz, mutation, contract, simulation, or architecture testing, running program analysis, or writing formal specifications.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Test Design, Architecture, and Doubles](#test-design-architecture-and-doubles)
- [Automated and Adversarial Verification Techniques](#automated-and-adversarial-verification-techniques)
- [Static Analysis, Type Proofs, and Sanitizers](#static-analysis-type-proofs-and-sanitizers)
- [Formal Methods and Specification](#formal-methods-and-specification)

## Test Design, Architecture, and Doubles

- **Quality pillars and schools:** Four unit-testing pillars (protection against regressions, resistance to refactoring, fast feedback, maintainability), Classical (Detroit) school vs. London (Mockist) school, testing observable behavior and final state over internal implementation details (eliminating tautological and change-detector tests), Humble Object pattern (isolating pure testable domain logic from thin untestable integration shells).
- **Test doubles and boundaries:** Test double taxonomy (dummy, stub, spy, mock, fake), managed vs. unmanaged out-of-process dependencies (substituting only unmanaged or external shared boundaries rather than internal collaborators), Test Pyramid vs. Testing Trophy / Honeycomb, characterization tests (pinning legacy behavior), approval and scrubbed golden-master testing.
- **Structure, hermeticity, and flake taxonomy:** Arrange-Act-Assert / Given-When-Then clarity, test data builders and object mothers over brittle shared fixtures, hermetic test isolation (injected virtual clocks, deterministic RNG seeds, isolated temp directories and ephemeral ports), flake root-cause taxonomy (async race conditions, shared mutable state, wall-clock or timezone drift, unordered collection assertions, port or network contention).

## Automated and Adversarial Verification Techniques

- **TDD craft:** Red-green-refactor rhythm, triangulation (adding concrete examples to generalize safely), obvious implementation vs. fake-it-until-you-make-it, independent test oracles.
- **Property-based testing:** QuickCheck-style generators and arbitraries, automatic counterexample shrinking and minimization, universal invariants, round-trip / invertibility properties (`decode(encode(x)) == x`), idempotence (`f(f(x)) == f(x)`), metamorphic relations (known output shifts under input transformations), oracle / differential properties (fast implementation checked against simple reference model), stateful model-based property testing.
- **Fuzzing and mutation testing:** Coverage-guided greybox fuzzing, structure-aware and grammar-based fuzzing, seed corpus curation and minimization, differential fuzzing across sibling implementations, crash triage and deduplication; mutation operators, mutant killing, surviving productive mutants, equivalent mutants, subsuming mutants, diff-scoped mutation testing on changed lines.
- **Contracts, simulation, and architecture checks:** Consumer-driven contract testing and provider verification, schema evolution compatibility modes (backward, forward, full, transitive), Deterministic Simulation Testing (DST: simulated network, disk, and clock with reproducible seed replay and deterministic fault injection), adversarial fault injection and linearizability verification, executable architecture tests and evolutionary fitness functions (layer boundaries, dependency direction, cycle freedom, complexity or bundle budgets).

## Static Analysis, Type Proofs, and Sanitizers

- **Program analysis fundamentals:** Soundness vs. completeness tradeoffs, false positives vs. false negatives, intraprocedural vs. interprocedural dataflow analysis, taint analysis (source-to-sink tracking and sanitizer validation), control-flow and call-graph analysis, abstract interpretation.
- **Type-level verification and runtime checks:** Refinement types, dependent types, linear and affine ownership types, typestate enforcement, exhaustive pattern matching; dynamic runtime sanitizers (AddressSanitizer / ASan, UndefinedBehaviorSanitizer / UBSan, ThreadSanitizer / TSan, MemorySanitizer / MSan), SAST / DAST / SCA, shrinking ratchets (monotonic baseline tightening on legacy codebases without blocking unrelated work).

## Formal Methods and Specification

- **Design by contract:** Preconditions, postconditions, class and loop invariants, vacuously true assertions, Liskov behavioral subtyping (contravariant preconditions, covariant postconditions, preserved invariants).
- **Specification languages and model checking:** TLA+ and Alloy relational modeling, safety invariants ("nothing bad happens") vs. liveness properties ("something good eventually happens"), weak vs. strong fairness, temporal logic (LTL / CTL), state-space explosion and symmetry reduction, bounded model checking, small-scope hypothesis, minimal counterexample traces, refinement mapping, stuttering invariance.
- **Solvers, symbolic methods, and conformance:** SAT and SMT solving, symbolic execution, concolic testing (concrete plus symbolic path exploration), deductive verification and interactive proof assistants, trace validation and specification-to-implementation conformance checking.
