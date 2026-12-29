# Concurrency

## Execution Models

- Shared-memory threads
- Message passing
- Actor model
- Communicating Sequential Processes / CSP channels and bounded-channel backpressure
- Event loop / Reactor pattern
- Proactor pattern
- Cooperative vs. preemptive multitasking
- Coroutines, fibers, and green threads
- Structured concurrency (bounded lifetimes, error/cancellation propagation)
- Cooperative cancellation
- Async cancellation safety and drop-safety invariants
- Work-stealing schedulers
- Thread-per-core architecture
- Domain decomposition and halo exchange (a big grid is cut into regions for many machines, which swap border values at every step, so no seam shows)

## Synchronization Primitives

- Mutex / exclusive lock
- Reader-writer lock
- Spinlock and adaptive lock
- Semaphore
- Condition variable
- Barrier and latch
- Futex
- Lock granularity and lock-scope minimization
- Consistent lock ordering
- Lock striping
- Thread confinement and thread-local storage
- Reentrancy and thread safety
- Monitor pattern
- Read-Copy-Update / RCU and SeqLock

## Memory Models

- Atomic operations
- Compare-and-Swap / CAS
- Load-Link/Store-Conditional / LL/SC
- Fetch-and-Add
- Memory ordering (happens-before, seq-cst, acquire-release, relaxed)
- Memory fences / barriers
- Store buffers and MESI cache coherency

## Non-Blocking Progress

- Progress guarantees (wait-free, lock-free, obstruction-free)
- ABA problem and tagged pointers
- Hazard pointers
- Epoch-based reclamation and Quiescent-State-Based Reclamation / QSBR
- Lock-free SPSC, MPSC, and MPMC ring-buffers

## Concurrency Hazards

- Safety invariants vs. liveness properties
- Deadlock freedom and Coffman conditions
- Livelock
- Starvation and fairness
- Data race vs. race condition
- Time-of-check to time-of-use / TOCTOU race
- Atomicity violation and order violation
- Lock contention and lock convoying
- Priority inversion, priority inheritance, and priority ceiling
- Thundering herd and spurious wakeups
- Timing-dependent flakiness
- Dynamic partial-order reduction / DPOR

## Deterministic Runtime State

- Determinism and referential transparency
- Pure transformations and immutability
- Persistent data structures (structural sharing)
- Convergent declarative state
- Idempotency
- Fixed-step execution
- Deterministic simulation
- Floating-point determinism (IEEE 754 rounding, FMA, associativity)
- Seeded PRNG isolation
