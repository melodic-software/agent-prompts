# Distributed Systems

## Failure Models

- Fallacies of distributed computing
- Partial failure
- Synchronous, asynchronous, and partially synchronous network models
- Crash-stop, crash-recovery, and Byzantine fault models
- Failure detectors (phi accrual)
- Split-brain (network partition leaving multiple nodes acting as authoritative leader)
- Distributed leases, TTLs, and fencing tokens
- Heartbeats
- Gossip / epidemic protocols
- SWIM-style membership protocols

## Clock Models

- Physical wall-clock drift and clock smearing
- Monotonic clocks
- Happens-before relation (partial vs. total order)
- Logical clocks and Lamport timestamps
- Vector clocks, version vectors, and dotted version vectors
- Hybrid Logical Clocks / HLC
- Bounded clock uncertainty intervals

## Distributed Consensus

- FLP impossibility
- Total order broadcast
- State Machine Replication / SMR
- Leader election
- Quorum consensus (Raft, Paxos, terms/epochs, log replication)
- Byzantine fault-tolerant quorums (PBFT, HotStuff)
- Quorum intersection
- Viewstamped Replication
- Atomic commit and deterministic transactions (pre-ordered log execution)
- Two-phase commit (2PC blocking hazard)
- Three-phase commit / 3PC
- Distributed locks with fencing tokens
- Barrier coordination
- Stateful edge actors

## Consistency Models

- Linearizability (atomic consistency)
- Sequential consistency
- Causal consistency
- Session guarantees (read-your-writes, monotonic reads/writes)
- Eventual consistency
- Strong eventual consistency
- Read-after-write consistency
- CAP theorem
- PACELC theorem
- CALM theorem (monotonicity)

## Replication Topologies

- Single-leader replication
- Multi-leader replication
- Leaderless replication (quorum-based)
- Synchronous, semi-synchronous, and asynchronous replication
- Chain replication
- Replication lag
- Read leases and bounded-staleness follower reads
- Failover fencing and partition-quorum recovery
- Partition-healing catch-up and log-snapshot transfer
- Read-repair
- Anti-entropy and Merkle trees
- Strict vs. sloppy quorums (`W + R > N`)
- Hinted handoff
- Write-ahead log shipping vs. logical replication

## Local-First Sync

- Local-first architecture
- Offline-first synchronization
- Sync engines
- Optimistic local mutations
- Conflict resolution
- Last-write-wins / LWW hazards
- Three-way / semantic merge
- State-based CRDTs / CvRDT
- Operation-based CRDTs / CmRDT
- Delta-state CRDTs
- Operational Transformation / OT
- Causal delivery for intermittently connected clients
- Version-skewed client compatibility
