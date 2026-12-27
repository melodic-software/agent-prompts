# Runtime Performance

## Latency Economics

- Request and frame budgets
- Latency vs. throughput vs. bandwidth
- Percentile distributions and tail latency (p50, p95, p99, p99.9)
- Tail-at-scale (fan-out amplification, hedged and tied requests)
- Hitching and jitter
- Cold-start latency and prewarming
- Time-to-first-byte / TTFB
- Amortization and steady-state throughput
- I/O-bound vs. compute-bound workloads

## Analytical Models

- Little's Law (`L = λW`)
- Amdahl's Law and Gustafson's Law
- Universal Scalability Law (USL — contention and coherency penalty)
- Queuing theory (M/M/1, M/M/c, utilization cliff near saturation)
- Queuing-time vs. service-time tail latency decomposition
- Roofline model (compute-bound vs. memory-bandwidth-bound)
- Worst-case scaling on adversarial inputs and critical path analysis

## Hardware Sympathy

- CPU cache hierarchy (L1i/L1d, L2, L3, TLB)
- Page faults, TLB shootdowns, and huge pages
- Spatial and temporal locality
- Cache-line alignment and padding
- False sharing
- Hardware prefetcher friendliness
- Data-Oriented Design (Structure of Arrays vs. Array of Structures)
- Branch prediction and branchless hot paths
- SIMD / vectorization and Instruction-Level Parallelism / ILP
- NUMA locality
- CPU affinity and core pinning
- Thermal and power throttling
- Context-switch cache pollution

## Hot-Path Efficiency

- Allocation-free hot paths
- Memory retention leaks (lapsed listeners, unbounded caches, closure capture)
- Zero-copy I/O (`sendfile` / splice semantics)
- Vectored I/O (scatter-gather)
- Memory-mapped I/O (`mmap` page-fault tradeoffs)
- Ring-buffer asynchronous I/O
- Buffered vs. direct I/O
- Syscall and context-switch overhead
- Non-blocking async I/O without event-loop or thread-pool starvation
- Batching, coalescing, debounce, and throttle
- Time slicing and work amortization
- Lazy vs. eager evaluation and bounded memoization
- Zero-allocation serialization / deserialization parsing

## Runtime Profiling

- On-CPU vs. off-CPU profiling (blocking, lock waits, I/O, scheduler delay)
- Sampling vs. instrumentation profilers (observer effect, safepoint bias)
- Flamegraphs and differential flamegraphs
- Heap and allocation profiling
- Hardware performance counters (IPC, LLC/TLB misses, branch mispredicts)

## Performance Benchmarking

- Coordinated omission
- Open-loop vs. closed-loop load generation
- Warmup, steady-state measurement, variance, and confidence intervals
- Comparable baselines and production-representative workloads
- Micro- vs. macro-benchmarking and performance regression bisection
