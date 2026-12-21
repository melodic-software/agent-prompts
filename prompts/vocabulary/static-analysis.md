# Static Analysis

## Program Analysis Fundamentals

- Soundness vs. completeness tradeoffs
- False positives vs. false negatives (precision vs. recall)
- Intraprocedural vs. interprocedural dataflow analysis
- Control-flow graph (CFG) and call-graph analysis
- Pointer and alias analysis
- Taint analysis (source-to-sink tracking and sanitizers)
- Reachability, liveness, and dead-code analysis
- Cyclomatic and cognitive complexity metrics

## Abstract Interpretation

- Abstract interpretation
- Galois connections (abstraction and concretization)
- Abstract lattices (join and meet)
- Fixpoint iteration
- Widening operators
- Narrowing operators
- Interval domains
- Octagon domains (relational inequalities)
- Size-change termination analysis

## Type-Level Verification

- Flow-sensitive type narrowing and control-flow typing
- Nullability and definite-assignment checking
- Gradual type-checking boundaries and strict-mode enforcement
- Exhaustiveness checking across union variants
- Ownership, lifetime, and borrow-checker diagnostics
- Static typestate transition checking
- Taint-tracked and capability-annotated type rules
- Branded and nominal wrapper checker rules

## Sanitizers, Security Scanning, and Governance

- AddressSanitizer (ASan)
- UndefinedBehaviorSanitizer (UBSan)
- ThreadSanitizer (TSan)
- MemorySanitizer (MSan) and LeakSanitizer (LSan)
- SAST (Static Application Security Testing)
- DAST (Dynamic Application Security Testing)
- SCA (Software Composition Analysis)
- Shrinking ratchets (monotonic baseline tightening)
- Custom AST lint and import-boundary rules
- Deterministic enforcement ladder (design, static analysis, tests, prose)
- Suppression and exclusion governance (justification and expiry)
