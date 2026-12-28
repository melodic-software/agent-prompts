# Computing Systems

Operating system kernels, storage engines, memory management, CPU/runtime performance, lock-free concurrency, network transport protocols, distributed consensus mechanics, and local-first sync.

## Vocabulary Index

### Machine Core

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Operating Systems | [operating-systems.md](operating-systems.md) | Backend, Realtime | `memory-management`, `storage-systems`, `concurrency`, `runtime-performance` | Privilege rings, scheduling, virtual memory/pages, VFS/io_uring kernel I/O, IPC, namespaces, and cgroups isolation |
| Storage Systems | [storage-systems.md](storage-systems.md) | Backend, Distributed | `operating-systems`, `databases`, `distributed-systems`, `reliability` | Block/object/POSIX interfaces, NVMe/SSD flash mechanics, RAID/erasure coding, durability barriers, and tiered distributed storage |
| Memory Management | [memory-management.md](memory-management.md) | Universal, Realtime | `operating-systems`, `runtime-performance`, `compilers`, `game-architecture` | Tracing GC, reference counting, pause pacing, deterministic lifetimes, arenas/slabs, fragmentation, and allocator locality |
| Runtime Performance | [runtime-performance.md](runtime-performance.md) | Universal, Realtime | `memory-management`, `operating-systems`, `concurrency`, `caching`, `performance-testing` | Profiling, CPU cache hierarchy, allocation-free hot paths, I/O efficiency, latency laws, and throughput optimization |
| Concurrency | [concurrency.md](concurrency.md) | Backend, Realtime | `distributed-systems`, `operating-systems`, `runtime-performance`, `formal-methods` | Synchronization, lock-free structures, async runtimes, structured concurrency, and race hazards |

### Distributed Core

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Networking | [networking.md](networking.md) | Backend, Distributed | `distributed-systems`, `security`, `video-streaming`, `multiplayer-netcode` | Transport protocols, TLS, congestion control, DNS, proxying, load balancing, and wire efficiency |
| Distributed Systems | [distributed-systems.md](distributed-systems.md) | Backend, Distributed | `concurrency`, `storage-systems`, `messaging`, `stream-processing`, `reliability`, `local-first-sync` | Consensus, replication, consistency models, clocks, and failure modes |
| Local-First Sync | [local-first-sync.md](local-first-sync.md) | Web, Distributed | `distributed-systems`, `frontend-architecture`, `cryptography`, `ui-states` | Offline-first replicas, CRDT/OT convergence, causal sync, rebasing, partial replication, and encrypted sync |
