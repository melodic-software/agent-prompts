# Memory Management

## Tracing Garbage Collection Fundamentals

- Tracing collection (mark-sweep, mark-compact, semi-space Cheney copying)
- Tri-color marking (white/grey/black sets) and strong/weak invariants
- Snapshot-At-The-Beginning (SATB) vs. incremental-update write barriers
- Read (load) barriers and colored pointers for concurrent relocation
- Exact (precise stack-map) vs. conservative root scanning and pinning
- Generational GC grounded in the weak generational hypothesis
- Nursery/eden, survivor spaces, and tenured-generation promotion
- Inter-generational tracking via remembered sets and dirty card tables
- Card-table false-sharing and dirty-card refinement queue backpressure
- Compressed pointers halving reference footprint on 64-bit heaps
- Region-based incremental compacting collectors for bounded pause targets
- Floating garbage and allocation-rate vs. concurrent mark-rate races

## Reference Counting, Pauses, and Pacing

- Immediate reference counting (deterministic drop vs. atomic traffic)
- Biased reference counting (thread-local non-atomic fast path vs. shared)
- Deferred reference counting and coalesced reference-count updates
- Cycle collection (trial deletion, candidate buffering, backup tracing)
- Safepoints, poll-page insertion, and time-to-safepoint (TTSP) stalls
- Stop-the-world (STW) pause vs. throughput vs. heap-headroom triad
- GC pacing controllers, heap trigger ratios, and mutator assist throttling
- Allocation-rate smoothing and headroom against burst traffic spikes
- Weak, soft, and phantom references plus finalizer resurrection hazards
- Unmanaged off-heap native buffers invisible to GC occupancy triggers

## Deterministic Lifetimes and Manual Reclamation

- Resource Acquisition Is Initialization (RAII) lexical-scope lifetimes
- Ownership, lexical borrowing, and compile-time region inference
- Linear and affine move semantics preventing aliased mutable ownership
- Polymorphic custom allocators (scoped scratch handles passed explicitly)
- Static escape analysis and stack-frame promotion avoiding heap allocation
- Explicit request/frame lifetime arenas with `O(1)` bulk reset
- Intrusive containers and generational handles replacing raw pointers
- Manual memory flaws (use-after-free, double-free, dangling pointers)
- Quarantine allocators, guard pages, and shadow-memory sanitizers

## Allocator Design, Fragmentation, and Hardware Locality

- Bump-pointer arena allocators (`O(1)` bump, zero per-object metadata)
- Segregated size-class allocators and intrusive free lists
- Slab and fixed-size object-pool allocators maximizing spatial locality
- Binary buddy allocators for power-of-two splitting and coalescing
- Thread-local caching magazines avoiding global heap-lock contention
- Large-object direct `mmap` allocation bypassing small-bin size classes
- Allocator metadata side-tables vs. inline boundary-tag headers
- Over-aligned allocations for SIMD vectors and hardware cache lines
- Internal fragmentation (padding waste) vs. external fragmentation (holes)
- Heap compaction, page decommit (`MADV_DONTNEED`/`MADV_FREE`), and RSS
- NUMA-node local allocation and cache-line false-sharing avoidance
