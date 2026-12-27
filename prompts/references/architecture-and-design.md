# Architecture and Design

Read before choosing an architecture, comparing options, designing module boundaries or contracts, planning scale-out/resilience, or structuring external configuration.

## Contents

- [Problem-First Option Analysis](#problem-first-option-analysis)
- [Modular Boundaries](#modular-boundaries)
- [Runtime Resilience](#runtime-resilience)
- [Configuration Boundaries](#configuration-boundaries)

## Problem-First Option Analysis

- **Start from problem and constraints:** State the concrete failure mode, requirements, and constraints before naming a solution.
- **Compare grounded alternatives:** Evaluate 2–3 distinct options (including the simplest viable approach) with "when to use" criteria, maintenance cost, and failure modes, recommending one with evidence—never popularity.
- **Design toward the normative target state when evidence warrants it:** Follow healthy conventions by default; when metrics, friction, or new requirements justify a shift, drive design toward the normative target state (ideal data shape and module boundaries) rather than cementing legacy drift, delivered in incremental slices.
- **Scale rigor and record consequential choices:** Match design depth to consequence, uncertainty, and reversibility (relaxing rigor only on explicitly marked prototypes). Distinguish real consumer contracts from accidental behavior, record one-way or cross-module tradeoffs in ADRs, and never silently weaken one requirement to improve another.

## Modular Boundaries

- **Subtract first, then shape data before logic:** Strip dead code, speculative wrappers, and redundant validators before building on the simpler base. Define core data structures and access patterns before control flow, and DRY underlying structure rather than chasing line-level deduplication.
- **Match stack to workload and start relational-first:** Fit language, runtime, and storage to real bottlenecks (CPU vs. I/O) and repo operability using current stable versions; modernize existing code only in touched lines. Default to a proven relational database and its native capabilities (JSON, full-text search, vector/time-series extensions) before adding extra storage engines. Prefer stdlib and already-adopted libraries; vet maintenance health, security, license, and transitive footprint via automated SCA before adding dependencies.
- **Compose brownfield-aware boundaries:** Favor a Modular Monolith with per-subdomain style matched to complexity (simple CRUD, vertical slices, hexagonal ports, or Clean/DDD), narrow deep modules, and minimal multi-consumer shared kernels; in brownfield repos, improve at local seams without hybrid drift. Enforce module boundaries and file-size caps with automated architecture tests.
- **Co-locate registration and avoid reflection wiring:** Co-locate dependency registrations and slice siblings (validators, authorizers) beside the vertical slice or module that owns them; prefer explicit compile-time or source-generated mapping and pipelines over runtime reflection.
- **Separate pure core from I/O pragmatically:** Keep pure domain logic independent of injected I/O and orchestration; favor composition over deep inheritance, layer cross-cutting concerns via pipelines/middleware, and apply SOLID, CQS, DDD, or Law of Demeter only where they cut real coupling.
- **Build capability-oriented ports and Anti-Corruption Layers:** Extract abstractions only along real axes of change from concrete implementations. Name ports and caller-owned contracts by domain capability (never vendor or framework mechanics), keep public surfaces minimal and stable, and translate external inputs, outputs, and errors into canonical domain types strictly at adapter edges.

## Runtime Resilience

- **Eliminate shared mutable state before serializing:** When concurrent actors might mutate one file, key, branch, or object, isolate per-actor artifacts or partitions and merge on read (two workers editing different fields of one file is still shared mutation). Serialize structurally (locks, single writer, atomic CAS) only when a single shared writer is a true invariant.
- **Default to immutability, idempotency, and structured concurrency:** Keep shared state, value objects, events, config snapshots, and release artifacts immutable (confining local mutation to measured hot paths). Make retried or consequential mutations idempotent via natural/idempotency keys or convergent state. Prevent races, TOCTOU bugs, deadlocks, and leaked tasks via structured concurrency, confined ownership, consistent lock ordering, and cancellation propagation.
- **Model lifecycles explicitly and fail safely:** Express complex workflows, protocols, and UI flows as explicit state machines with runtime invariant assertions. Fail fast and closed on vital, security, billing, or safety paths; degrade gracefully with explicit degraded-state signals on optional dependencies. Evolve live APIs, events, and persistent schemas backward-compatibly (expand-and-contract); ship risky changes via flags or canaries; bound all queues, caches, and concurrency.
- **Use event-driven decoupling and distributed resilience guards:** Prefer event-driven push (Hollywood Principle) over polling where async decoupling adds value—keeping simple synchronous calls direct—and separate private domain, versioned integration, and UI events. Prevent dual-writes (outbox/inbox, sagas, dead-lettering) and guard remote calls with bounded timeouts, cancellation, backpressure, rate limits, circuit breakers, bulkheads, and single-layer jittered retries strictly on transient idempotent faults.
- **Guarantee deterministic cache freshness and zero-manual-reload deploys:** Pair content-hashed immutable assets with long-lived caching while keeping mutable entry points (HTML shells, service workers, manifests) strictly revalidated (`no-cache` / `ETag` / `must-revalidate`), verifying headers in deploy smoke checks and handling active-session version skew cleanly. Treat non-UI caches as disposable read optimizations behind a capability abstraction (L1 in-process, drop-in L2 backplane) with single-flight stampede protection, schema-versioned keys, bounded size/TTL, and explicit write-path invalidation.
- **Design stateless, scale-out-ready services:** Keep sessions, auth state, caches, rate limits, locks, pub/sub, and job claims out of local process memory and ephemeral disk; coordinate scheduled work across replicas via distributed leases or transactional claiming; wire distinct liveness/readiness probes and graceful shutdown draining. If single-instance deployment is genuinely right today, document that assumption and isolate state behind clean adapter seams.
- **Prevent runtime split-brain:** Enforce one authoritative owner per state domain (eliminating dual writers, competing control loops, and divergent local-vs-remote state). Guard distributed leases, locks, and claimed work with monotonic fencing tokens or epoch-generation CAS version checks and fail-closed quorum so expired holders or healed partitions cannot corrupt state.

## Configuration Boundaries

- **Validate config at startup and keep workflows declarative:** Externalize genuinely varying knobs into startup-validated, schema-versioned config with safe defaults (never build a config framework). Keep configs and workflows declarative—extract multi-line scripts and procedural logic into standalone typed/linted source files invoked as single-line commands. Anchor runtime paths dynamically (shallow `./` inside slices, logical contracts across boundaries; avoid deep `../../..` or hardcoded host paths) and pin external dependencies behind hot-swappable adapters.
- **Eliminate policy split-brain and keep pins synchronized:** Evaluate one canonical declarative policy across local preflight, CI review, and merge gates rather than duplicating rules across scripts. Keep lockfiles, digests, and version pins mechanically synchronized whenever declarations change.
