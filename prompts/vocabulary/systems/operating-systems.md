# Operating Systems

## Privilege Boundaries, Scheduling, and Process Lifecycle

- User-space vs. kernel-space privilege rings, trap gates, and syscall ABI
- Kernel page-table isolation (KPTI) and vDSO fast-path user calls
- Hardware interrupt top-half handlers vs. deferred bottom-half workqueues
- Context-switch overhead (register save, SIMD state, cache cold-start)
- Kernel threads, workqueues, and wait-queue sleep/wakeup mechanics
- Preemptive fair CPU scheduling (virtual-deadline EEVDF vs. weighted fair queuing)
- Per-CPU runqueues, work-conserving load balancing, and wake-affine locality
- Real-time scheduling classes (FIFO, round-robin, Earliest Deadline First)
- Processor affinity masks, IRQ steering, and isolated-core tickless mode
- `fork`/`exec` copy-on-write process creation vs. `posix_spawn` fast paths
- Thread groups, zombie reaping, orphan reparenting, and process groups

## Virtual Memory and Page Management

- Multi-level hardware page tables, walks, and ASID/PCID address tags
- Cross-core TLB shootdown IPIs on `munmap` and permission transitions
- Demand paging (minor soft vs. major disk page faults) and CoW fault storms
- Transparent vs. explicit huge pages (`2 MiB`/`1 GiB`) and compaction stalls
- Unified page cache, anonymous vs. file-backed pages, and LRU reclamation
- Memory overcommit accounting, swap thrashing, and OOM-killer scoring
- Kernel resource-pressure telemetry tracking CPU, memory, and I/O stall contention
- Memory-mapped regions (`mmap`, `madvise`, `mlock`) and VMA lock contention
- Address Space Layout Randomization (ASLR) and `W^X` page permissions
- Page-fault handler fast paths and swap-in readahead heuristics

## Virtual Filesystem and Kernel I/O Paths

- Virtual File System (VFS) layer with `inode` and `dentry` caches
- POSIX hard links, symlinks, atomic `rename`, and open-unlinked files
- File descriptor tables, `O_CLOEXEC` inheritance hygiene, and FD limits
- Advisory locks (BSD `flock` vs. POSIX `fcntl` record locks) vs. mandatory file-locking semantics
- Journaling filesystems (metadata, ordered, full) vs. copy-on-write trees
- Dirty-page writeback throttling (`dirty_ratio`, background writeback cliffs)
- Readiness I/O multiplexing (`epoll`, `kqueue`, `poll`)
- Completion-based async I/O (`io_uring` shared submission/completion rings vs. IOCP completion ports)
- Registered fixed I/O buffers and kernel-side submission polling eliminating syscalls
- Zero-copy kernel paths (`splice`, `tee`, `copy_file_range`) and DMA
- Block-layer I/O merging and page-cache vs. `O_DIRECT` bypass paths

## Inter-Process Communication and Kernel Isolation

- Anonymous pipes, FIFOs, and local domain sockets (`SCM_RIGHTS` FD passing)
- POSIX shared memory, sealed anonymous memory descriptors, and cross-process futexes
- Signal masks, event-loop signal delivery, and async-signal-safety
- Shared-memory ring buffers and lightweight kernel event-counter signaling
- Rootless user-namespace UID/GID mapping and pivot-root filesystem jails
- Kernel isolation namespaces (`pid`, `net`, `mnt`, `uts`, `ipc`, `user`)
- Hierarchical resource-control groups enforcing unified CPU, memory, and I/O limits
- Fine-grained POSIX capability dropping and `no_new_privs` barriers
- Syscall allowlist filtering (`seccomp-bpf`) and verifier-checked eBPF hooks
- Mandatory Access Control (MAC) policies confining compromised processes
