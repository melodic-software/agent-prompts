# Storage Systems

## Storage Interfaces

- Block volumes vs. immutable object stores vs. distributed POSIX filesystems
- NVMe multi-queue parallelism (per-core queues, deep queue depths)
- NVMe-oF disaggregated flash pool latency characteristics (RDMA, TCP)
- Queue-depth saturation curves (IOPS scaling vs. p99 latency knee)
- Direct `O_DIRECT` and user-space kernel-bypass polled storage I/O

## Flash Storage Mechanics

- Flash Translation Layer / FTL logical-to-physical out-of-place mapping
- NAND page-write vs. erase-block asymmetry and dynamic/static wear leveling
- Device write amplification factor / WAF and over-provisioning headroom
- Write-cliff degradation and SSD endurance ratings (DWPD / TBW)
- `TRIM` / `DEALLOCATE` unmap hints and SSD GC tail-latency spikes
- Zoned Namespaces / ZNS sequential append zones eliminating device GC

## Storage Redundancy

- Replication factor vs. erasure coding overhead and tail-latency tradeoffs
- Reed-Solomon `(k, m)` erasure coding stripes and degraded-read cost
- Locally Repairable Codes / LRC bounding cross-rack repair bandwidth
- RAID levels and rebuild-window dual-failure exposure (parity RAID-5/6 vs. mirrored RAID-10)
- RAID write-hole mitigation (NVRAM journals, CoW stripes, intent bitmaps)

## Data Integrity

- End-to-end checksums stored out-of-band detecting silent bit-rot
- Silent corruption vectors (drive firmware bugs, bus flips, phantom writes)
- Merkle-tree block verification and copy-on-write checksum validation
- Background integrity scrubbing and self-healing parity reconstruction
- Annualized Failure Rate / AFR, MTTDL, and failure-domain placement

## Durability Barriers

- Volatile drive write-cache hazards and Power-Loss Protection / PLP
- Durability barriers (`fsync`, `fdatasync`, Force Unit Access `FUA`)
- Crash-safe POSIX temp-file write, `fsync`, atomic `rename`, dir `fsync`
- Torn-write detection and `4 KiB` physical vs. `512 B` logical alignment
- Write-intent logs and journal replay fencing after unclean power loss

## Volume Management

- Copy-on-write vs. redirect-on-write snapshots and writable volume clones (overwrite-after-copy vs. write-new-location)
- Thin provisioning over-allocation pools and space-exhaustion cliffs
- Block-level discard alignment and thin-pool metadata exhaustion recovery
- Fixed vs. content-defined Rabin chunking and inline/offline deduplication
- Transparent block compression, key rotation, and unaligned RMW penalties

## Distributed Storage

- Split control-plane metadata servers vs. horizontally scaled chunk servers
- Client-direct chunk I/O bypassing metadata servers via extent leases
- Metadata namespace partitioning (subtree splitting vs. hash distribution)
- Extent placement groups, deterministic placement maps, and rebalancing
- Append-only immutable chunk stores with background orphan-chunk GC
- Strong read-after-write object consistency and multipart commit atomicity
- Conditional `ETag` object writes preventing concurrent overwrite races
- Hot/warm/cold storage tiering, temperature migration, and archive latency
- Cross-region asynchronous object replication and lifecycle expiry rules
- Tail-latency hedging on degraded erasure-coded chunk reconstructions
- Small-file metadata amplification mitigated via blob-packing volumes
