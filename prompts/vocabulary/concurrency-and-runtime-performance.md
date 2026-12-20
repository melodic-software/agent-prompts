# Concurrency, Systems Correctness, and Runtime Performance Vocabulary

Read when writing or debugging concurrent, parallel, async, or low-level systems code, modeling deterministic runtime state, profiling CPU/memory/I/O bottlenecks, or optimizing latency and resource efficiency.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Concurrency Models and Synchronization](#concurrency-models-and-synchronization)
- [Concurrency Hazards and Runtime Correctness](#concurrency-hazards-and-runtime-correctness)
- [State, Determinism, and Type-Level Invariants](#state-determinism-and-type-level-invariants)
- [Latency, Scalability, and Performance Modeling](#latency-scalability-and-performance-modeling)
- [Hardware Sympathy, Memory, and I/O Efficiency](#hardware-sympathy-memory-and-io-efficiency)
- [Profiling and Benchmarking Methodology](#profiling-and-benchmarking-methodology)

## Concurrency Models and Synchronization

- **Execution models:** Shared-memory threads vs. message passing (Actors, Communicating Sequential Processes / channels), event loop / reactor vs. proactor, cooperative vs. preemptive multitasking, structured concurrency (bounded task lifetimes, parent-child error and cancellation propagation), cooperative cancellation, work-stealing schedulers.
- **Synchronization primitives:** Mutex, reader-writer lock, spinlock, semaphore, condition variable, barrier, lock granularity and lock-scope minimization, consistent lock ordering (preventing circular wait), lock striping, thread confinement, reentrancy, thread safety.
- **Low-level memory and progress:** Atomic operations (compare-and-swap / CAS, load-link/store-conditional), memory ordering and visibility (happens-before, sequential consistency, acquire-release, relaxed, memory fences/barriers), progress guarantees (wait-free, lock-free, obstruction-free), ABA problem, hazard pointers and epoch-based reclamation.

## Concurrency Hazards and Runtime Correctness

- **Safety and liveness:** Safety invariants (invalid states never occur) vs. liveness properties (progress eventually occurs), deadlock freedom (breaking Coffman conditions: mutual exclusion, hold-and-wait, no preemption, circular wait), livelock, starvation.
- **Race and contention modes:** Data race (unsynchronized conflicting memory accesses) vs. race condition (timing-dependent semantic flaw), atomicity violation, order violation, lock contention and lock convoying, priority inversion and priority inheritance, timing-dependent flakiness.

## State, Determinism, and Type-Level Invariants

- **Deterministic state:** Determinism, referential transparency, pure transformations, immutability, persistent data structures (structural sharing), convergent declarative state, idempotency, fixed-step execution, floating-point determinism (rounding modes, associative order sensitivity).
- **Structural state safety:** Explicit finite state machines (FSM) and statecharts (hierarchical/orthogonal states, guards, entry/exit actions), making illegal states unrepresentable (discriminated unions over loose boolean flags), algebraic data types (sum and product types), exhaustive variant handling, refinement types, parse-don't-validate, temporal coupling elimination.

## Latency, Scalability, and Performance Modeling

- **Latency and throughput dynamics:** Frame/request budgets, latency vs. throughput vs. bandwidth, percentile distributions and tail latency (p50/p95/p99/p99.9), tail-at-scale (fan-out latency amplification, hedged requests), hitching and jitter, cold-start latency and prewarming.
- **Analytical laws and bottlenecks:** Little's Law, Amdahl's Law, Universal Scalability Law (serial contention plus cross-core coherency penalty), queuing utilization cliff (nonlinear latency growth near saturation), roofline model (CPU-bound vs. memory-bandwidth-bound vs. I/O-bound), algorithmic complexity and worst-case scaling on growing inputs.

## Hardware Sympathy, Memory, and I/O Efficiency

- **CPU and cache efficiency:** CPU cache hierarchy (L1/L2/L3), spatial and temporal cache locality, cache-line alignment and false sharing, data-oriented design (Structure of Arrays vs. Array of Structures), branch prediction and branchless hot paths, SIMD / vectorization, NUMA locality, thermal and power throttling.
- **Memory management:** Allocation-free hot paths, arena/bump/slab/object pools, stack vs. heap escape analysis, garbage collection tradeoffs (throughput vs. pause latency, allocation rate, generational behavior, stop-the-world pauses, write barriers), fragmentation, memory leaks, lapsed listeners, and closure/captured-scope retention.
- **I/O and compute hygiene:** Zero-copy I/O, vectored (scatter-gather) I/O, memory-mapped I/O, ring-buffer async I/O, buffered vs. direct I/O, syscall and context-switch overhead, non-blocking async I/O without event-loop or thread-pool starvation, batching and coalescing, time slicing and amortization, lazy vs. eager evaluation, memoization with bounded eviction/TTL and explicit invalidation.

## Profiling and Benchmarking Methodology

- **Diagnostic techniques:** On-CPU vs. off-CPU profiling (blocking, lock waits, I/O waits, scheduler delay), sampling vs. instrumentation profilers (observer effect), flamegraphs and differential flamegraphs, heap and allocation profiling, hardware performance counters (cache misses, branch mispredictions, IPC).
- **Benchmarking discipline:** Coordinated omission (open-loop vs. closed-loop load generation), warmup and steady-state measurement, variance and confidence intervals, comparable baselines, representative production-like workloads, micro- vs. macro-benchmarking, performance regression bisection.
