# Systems and Engineering Vocabulary

Read when designing, debugging, optimizing, or auditing distributed systems, concurrency, storage, runtime performance, security boundaries, correctness proofs, or developer experience.

Use these terms as precision conceptual hooks—apply only what fits the problem's scale, criticality, and constraints without introducing speculative complexity.

## Contents

- [Systems Correctness and Concurrency](#systems-correctness-and-concurrency)
- [Distributed Systems, Networking, and Data](#distributed-systems-networking-and-data)
- [Runtime Performance and Resource Efficiency](#runtime-performance-and-resource-efficiency)
- [Security, Isolation, and Trust Boundaries](#security-isolation-and-trust-boundaries)
- [Reliability, Observability, and Production Operations](#reliability-observability-and-production-operations)
- [Testing, Verification, and Developer Experience](#testing-verification-and-developer-experience)

## Systems Correctness and Concurrency

- **Concurrency properties:** Liveness, safety invariants, deadlock freedom, livelock, starvation, race conditions, data races, atomicity, visibility / memory ordering, lock contention, lock-scope minimization, lock-free / wait-free structures, reentrancy, thread safety, structured concurrency, cancellation propagation.
- **State and determinism:** Determinism, referential transparency, pure transformations, immutability, explicit state machines / statecharts, exhaustive variant handling, making illegal states unrepresentable (discriminated unions over loose boolean flags), temporal coupling elimination, fixed-step execution, floating-point determinism, idempotency, idempotency keys, natural keys, convergent declarative state.
- **Formal rigor:** Invariants, preconditions, postconditions, vacuously true assertions, design by contract, model checking, refinement types, algebraic data types, parse-don't-validate.

## Distributed Systems, Networking, and Data

- **Consistency and transactions:** ACID, linearizability, serializability, snapshot isolation, read-your-writes, monotonic reads, eventual consistency, causal consistency, CAP / PACELC tradeoffs, split-brain, quorum, consensus, fencing tokens, distributed leases and TTLs.
- **Messaging and integration:** Publish-subscribe, competing consumers, at-least-once vs. at-most-once vs. effectively-once delivery, transactional outbox / inbox, deduplication windows, sagas and compensating actions, dead-letter queues, poison-pill isolation, schema evolution (expand-and-contract), backward and forward compatibility, event-carried state transfer.
- **Resilience and transport:** Fallacies of distributed computing, bounded timeouts, jittered exponential backoff, retry budgets (preventing retry storms), rate limiting, token/leaky bucket, backpressure, load shedding, circuit breakers, bulkheads, graceful degradation, clock synchronization and monotonic clocks, delta encoding, interest management.
- **Storage and query design:** Query plans, index selectivity, covering indexes, N+1 query elimination, set-based operations, selective projection, keyset / cursor-based pagination vs. offset pagination, streaming and chunking, write amplification, read amplification, compaction, connection pooling, hot-partition mitigation.

## Runtime Performance and Resource Efficiency

- **Latency and bottlenecks:** Frame/request budget, p50/p95/p99 tail latency, latency vs. throughput, Little's law, Amdahl's law, CPU-bound vs. I/O-bound vs. memory-bandwidth-bound, hitching and jitter, cold-start latency, prewarming.
- **Memory and compute hygiene:** Cache locality, data-oriented design, false sharing, allocation-free hot paths, object/memory pools, zero-copy I/O, closure/captured-scope retention, batching and coalescing, time slicing and amortization, async I/O without event-loop or thread-pool blocking, lazy vs. eager evaluation, memoization with bounded eviction/TTL and explicit invalidation, algorithmic complexity on growing inputs, thermal and power throttling.

## Security, Isolation, and Trust Boundaries

- **Core posture:** Least privilege, defense in depth, zero trust, explicit trust boundaries, fail-closed defaults, threat modeling, blast-radius containment, privilege-escalation prevention, execution sandboxing, untrusted-data framing.
- **Vulnerability classes:** Injection (SQL, command, template, prompt), SSRF, CSRF, XSS, path traversal, deserialization flaws, TOCTOU races, timing side-channels, constant-time secret comparison, replay attacks, broken object-level authorization (BOLA/IDOR), supply-chain pinning, secret hygiene and redaction.

## Reliability, Observability, and Production Operations

- **Operability and rollout:** Kill switches, feature flags, canary and progressive delivery, blue-green deployment, reversible migrations, disaster recovery (RPO/RTO), graceful shutdown and draining, health/readiness/liveness probes, capacity planning, bounded queues and resource lifecycles.
- **Observability:** Structured logging, metrics (RED / USE), distributed tracing, correlation IDs, cardinality control, signal-to-noise ratio, SLOs / SLIs / error budgets, burn-rate alerting, crash reporting, profiling and flamegraphs, bisecting regressions.

## Testing, Verification, and Developer Experience

- **Verification techniques:** Behavioral integration/contract/end-to-end tests, characterization pins, fuzzing, property-based testing, differential testing, diff-scoped mutation testing, scrubbed golden/snapshot tests, deterministic simulation, record-and-replay, fault injection / chaos testing, executable architecture tests, regression gates, blind review.
- **API and interface ergonomics:** Principle of Least Astonishment (POLA), Pit of Success, convention over configuration (sensible defaults), progressive disclosure in APIs (minimal 80% surface + clean 20% escape hatches), composability over configuration explosion, orthogonality, naming symmetry (`open`/`close`, `encode`/`decode`), explicit over implicit, minimal stable public contracts, encapsulation, Anti-Corruption Layers.
- **Diagnostics, onboarding, and docs:** Actionable 4-part developer diagnostics (what failed, where, why, how to fix), fail fast and fail loudly, Time to First Hello World (TTFHW), Diátaxis documentation framework (Tutorials, How-To Guides, Reference, Explanation), living single-source docs derived from code/schemas, semantic versioning, graceful deprecation with migration paths and codemods, hermetic reproducible builds, fast local feedback loops.
