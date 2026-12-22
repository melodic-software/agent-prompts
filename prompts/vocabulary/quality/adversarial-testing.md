# Adversarial Testing

## Property-Based and Metamorphic Testing

- QuickCheck-style generators and arbitraries
- Custom domain shrinking strategies
- Automatic counterexample shrinking and minimization
- Universal invariant properties
- Round-trip and invertibility properties (`decode(encode(x)) == x`)
- Idempotence properties (`f(f(x)) == f(x)`)
- Commutativity, associativity, and conservation properties
- Metamorphic testing and metamorphic relations
- Differential and reference-oracle properties
- Stateful model-based property testing
- Combinatorial and pairwise (t-way) testing

## Fuzzing

- Coverage-guided greybox fuzzing
- Concolic testing (hybrid concrete and symbolic execution)
- Sanitizer-instrumented fuzzing (ASan, UBSan, TSan, MSan, LSan)
- Structure-aware and grammar-based fuzzing
- Seed corpus curation and dictionary synthesis
- Corpus minimization
- Differential fuzzing across sibling implementations
- Continuous fuzzing and crash deduplication
- Regression corpus pinning from discovered crashes

## Mutation Testing

- Mutation operators (arithmetic, relational, logical, boundary, deletion)
- Mutant killing vs. surviving productive mutants
- Equivalent mutants and subsuming mutants
- Diff-scoped mutation testing
- Mutation score over raw line coverage

## Simulation and Fault-Injection Verification

- Deterministic Simulation Testing (DST)
- Simulated network, disk, scheduler, and virtual clock
- Reproducible seed replay
- Deterministic fault injection (packet loss, partitions, corruption, skew)
- Linearizability and serializability history checking
- Adversarial fault injection and chaos-style invariant assertions
