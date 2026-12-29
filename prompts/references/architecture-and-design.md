# Architecture and Design

Read before choosing an architecture, designing module boundaries or contracts, or planning resilience, scale-out, or config.

## Contents

- [Problem-First Option Analysis](#problem-first-option-analysis)
- [Modular Boundaries](#modular-boundaries)
- [Runtime Resilience](#runtime-resilience)

## Problem-First Option Analysis

- **Start from problem and constraints:** State the concrete failure mode, requirements, and constraints before naming a solution.
- **Compare grounded alternatives:** Survey existing free, native, or off-the-shelf options before building custom tooling or wrappers. Evaluate 2–3 distinct options (including the simplest viable approach) with "when to use" criteria, maintenance cost, and failure modes; recommend one with evidence, never popularity.
- **Target normative design incrementally:** Follow conventions only when proven healthy by live code and checks; when metrics, modernization goals, or friction justify a shift, design toward the normative data shape and boundaries delivered in incremental slices.
- **Scale rigor and record tradeoffs:** Match design depth to consequence, uncertainty, and reversibility. Distinguish real consumer contracts from accidental behavior, record one-way or cross-module choices in ADRs, and never silently weaken one requirement to improve another.

## Modular Boundaries

- **Subtract first, shape data before logic:** Remove speculative layers first; define core data shapes and access patterns before control flow, and DRY underlying structure rather than chasing line-level duplication.
- **Fit stack and start relational-first:** Match language, runtime, and storage to actual CPU/I/O bottlenecks and operability; default to a proven relational database and its native extensions before adding extra storage engines, and prefer stdlib or already-adopted libraries, vetting any new dependency's maintenance, security, and license.
- **Share from the first use:** Search the whole organization before writing. Build code that another product, tool, or pipeline could use in its shared home at once, with a general contract over today's needs and no trace of its first consumer; pin the version each consumer takes. Keep look-alike code apart only when it follows different rules, and add no option nobody can name a use for.
- **Protect what is painful to change:** Settle identifiers, saved formats, event names, public contracts, data ownership, and dependency direction with evidence first. Treat paths as public contracts: give renamable things a permanent opaque identifier without meaning, resolve content by ID (never path-derived meaning or hardcoded content paths), and keep title, status, owner, version, and category as data keyed by it—so renaming a concept mutates only its data, never paths, code, or saved data (rename test).
- **Eliminate coupling points and hidden connascence:** Inventory points of coupling upfront and eliminate or encapsulate each one, removing hidden connascence (duplicated text, implicit order, shared dumping folders, hand-maintained lists). Pass the change-amplification test ("When this changes, what breaks?" answers "nothing" outside its owner) and the leak test (internals swap without touching contracts or callers).
- **Generate catalogs and build item-agnostic tools:** Generate one canonical catalog from source data (ID, metadata, location, relationships) rather than hand-maintaining lists. Browse, search, and edit through schema-driven, item-agnostic tools that write edits back to the source data, so new items appear everywhere without code edits; until a tool exists, use a generated index and never encode the gap into paths or names.
- **Look up conventions at their single source:** Keep one source of truth for organization conventions, schemas, and formats. Look them up from that canonical home at use time rather than hardcoding copies, and surface and reconcile drift at the source rather than in its consumers.
- **Compose brownfield-aware boundaries:** Favor a Modular Monolith with per-subdomain style matched to complexity, narrow deep modules, and minimal shared kernels; prefer clean cutover over permanent hybrid coexistence when scope permits, or improve brownfield repos at local seams without hybrid drift.
- **Co-locate registration and keep pure core separate:** Co-locate slice registrations and siblings beside the owning module, prefer explicit compile-time wiring over runtime reflection, keep pure domain logic independent of I/O, and favor composition over deep inheritance.
- **Build capability ports and Anti-Corruption Layers:** Extract abstractions only along real axes of change; name ports by domain capability (never vendor mechanics) and translate external inputs, outputs, and errors into canonical domain types at adapter edges.

## Runtime Resilience

- **Eliminate shared mutable state before serializing:** Isolate per-actor artifacts or partitions and merge on read whenever concurrent actors touch one file, key, or branch; serialize (locks, single writer, CAS) only when a single shared writer is a true invariant.
- **Default to immutability, idempotency, and structured concurrency:** Keep shared state, events, and release artifacts immutable; make retried mutations idempotent via natural/idempotency keys; prevent races and leaked tasks via structured concurrency and cancellation propagation.
- **Model lifecycles explicitly and fail safely:** Use explicit state machines with invariant checks for complex flows. Fail fast and closed on vital, security, billing, or safety paths; degrade gracefully with explicit degraded-state signals on optional dependencies. Evolve live APIs, events, and persistent schemas backward-compatibly (expand-and-contract) and bound all queues, caches, and concurrency.
- **Decouple distributed boundaries safely:** Use event-driven push over polling where async decoupling adds value; prevent dual-writes via outbox/inbox or sagas; guard remote calls with bounded timeouts, backpressure, circuit breakers, and single-layer jittered retries on transient idempotent faults.
- **Design stateless scale-out and prevent split-brain:** Keep sessions, auth state, caches, locks, and job claims out of local process memory; treat non-UI caches as disposable abstractions with single-flight stampede protection and versioned keys; content-hash assets and revalidate entry points; enforce one authoritative owner per state domain with monotonic fencing tokens or epoch CAS and fail-closed quorum.
- **Keep config and policy declarative and pinned:** Validate externalized config at startup with safe defaults, evaluate one canonical declarative policy across preflight/CI/merge gates to prevent policy split-brain, and keep lockfiles, digests, and version pins mechanically synchronized.
