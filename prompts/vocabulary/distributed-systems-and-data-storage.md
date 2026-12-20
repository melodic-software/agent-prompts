# Distributed Systems, Messaging, and Data Storage Vocabulary

Read when designing or debugging distributed services, consistency and transactions, replication, partitioning, storage engines, query optimization, caching, streaming/data pipelines, search/retrieval, offline sync, or async messaging.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Distributed Foundations, Time, and Consensus](#distributed-foundations-time-and-consensus)
- [Consistency Models and Replication](#consistency-models-and-replication)
- [Transactions and Concurrency Control](#transactions-and-concurrency-control)
- [Storage Engines, Indexing, and Data Engineering](#storage-engines-indexing-and-data-engineering)
- [Partitioning, Caching, and Search/IR](#partitioning-caching-and-searchir)
- [Messaging, Streaming, Integration, and Sync](#messaging-streaming-integration-and-sync)

## Distributed Foundations, Time, and Consensus

- **Network and failure realities:** Fallacies of distributed computing, partial failure, synchronous vs. asynchronous vs. partially synchronous network models, failure detectors (phi accrual), split-brain, fencing tokens, distributed leases, TTLs, and heartbeats.
- **Time and ordering:** Physical/wall-clock drift and leap seconds vs. monotonic clocks, happens-before relation, logical clocks (Lamport timestamps, vector clocks, hybrid logical clocks / HLC), bounded clock uncertainty intervals.
- **Consensus and coordination:** FLP impossibility, total order broadcast, state machine replication (SMR), leader election, quorum consensus (Raft/Paxos terms/epochs, log replication, safety vs. liveness), atomic commit (Two-Phase Commit / 2PC blocking hazard, Three-Phase Commit), distributed locks (efficiency vs. correctness requiring fencing tokens).

## Consistency Models and Replication

- **Consistency spectrum:** Linearizability (atomic consistency), sequential consistency, causal consistency, session guarantees (read-your-writes, monotonic reads, monotonic writes, writes-follow-reads), eventual consistency, CAP and PACELC tradeoffs.
- **Replication topologies:** Single-leader vs. multi-leader vs. leaderless (quorum-based) replication, synchronous vs. semi-synchronous vs. asynchronous replication, replication lag, failover and split-brain mitigation, read-repair and anti-entropy (Merkle trees), strict vs. sloppy quorums (`W + R > N`) and hinted handoff.

## Transactions and Concurrency Control

- **Isolation and anomalies:** ACID vs. BASE, isolation levels (Read Uncommitted, Read Committed, Repeatable Read, Snapshot Isolation, Serializable), concurrency anomalies (dirty read, dirty write, non-repeatable read, phantom read, lost update, read skew, write skew).
- **Control mechanisms:** Multi-Version Concurrency Control (MVCC), Two-Phase Locking (2PL), predicate and index-range locks, Serializable Snapshot Isolation (SSI), optimistic concurrency control (compare-and-swap / version numbers / ETags) vs. pessimistic locking, idempotency, idempotency keys, natural keys.

## Storage Engines, Indexing, and Data Engineering

- **Storage internals:** B-Trees / B+Trees (in-place pages, page splits) vs. LSM-Trees (MemTable, SSTables, Bloom filters, size-tiered vs. leveled compaction), Write-Ahead Logging (WAL) and checkpointing, read/write/space amplification, row-oriented (OLTP) vs. column-oriented (OLAP, vectorized execution, dictionary/run-length compression), object storage vs. block storage.
- **Query design and access paths:** Cost-based query plans, index selectivity and cardinality, covering indexes, composite index leftmost prefix, full table scan vs. index scan vs. index-only scan, N+1 query elimination, set-based operations, selective projection, keyset / cursor-based pagination vs. offset pagination, streaming and chunking, connection pooling, materialized views, normalization vs. denormalization.
- **Data engineering and streaming analytics:** Batch vs. stream processing, event time vs. processing time, tumbling/hopping/sliding/session windows, watermarks and late-arriving data handling, Change Data Capture (log-based CDC), data contracts, schema evolution (expand-and-contract, backward/forward compatibility), data lineage, idempotent backfills, dual-read verification, slowly changing dimensions (SCD), medallion/staged curation layers.

## Partitioning, Caching, and Search/IR

- **Partitioning and sharding:** Key-range vs. hash partitioning, consistent hashing and virtual nodes, online rebalancing, local vs. global secondary indexes, hot-key / hot-partition mitigation (key salting, skew detection).
- **Caching topologies:** Cache-aside (lazy loading), read-through, write-through, write-behind (write-back), refresh-ahead, eviction policies (LRU, LFU, TinyLFU), TTL with jitter, explicit invalidation, cache stampede / thundering herd, singleflight / request coalescing, negative caching, cache penetration and avalanche.
- **Search and information retrieval (IR):** Inverted indexes, tokenization/stemming/normalization, lexical scoring (TF-IDF, BM25), dense vector embeddings and Approximate Nearest Neighbor (ANN / HNSW / IVF-PQ), hybrid lexical + dense retrieval, Reciprocal Rank Fusion (RRF), reranking, retrieval quality metrics (Recall@k, Precision@k, MRR, NDCG).

## Messaging, Streaming, Integration, and Sync

- **Enterprise integration patterns (EIP):** Point-to-point queues vs. publish-subscribe vs. append-only partitioned logs (consumer groups, offsets), competing consumers, delivery semantics (at-most-once, at-least-once, effectively-once via idempotent receiver and deduplication windows), dual-write problem, transactional outbox and inbox, sagas (choreography vs. orchestration, compensating and pivot transactions), dead-letter queues (DLQ), poison-pill isolation, claim-check pattern, content-based router, splitter/aggregator, event notification vs. event-carried state transfer (ECST).
- **Flow control and wire resilience:** Backpressure, flow control, rate limiting (token bucket, leaky bucket, sliding window), bounded timeouts, jittered exponential backoff, retry budgets (preventing retry storms), delta encoding, interest management.
- **Offline and local-first sync:** Sync engines, optimistic local mutations, conflict resolution (Last-Write-Wins hazards, three-way/semantic merge, state-based and operation-based CRDTs, Operational Transformation / OT), causal delivery across intermittently connected clients, version-skewed client compatibility.
