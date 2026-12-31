# Databases

## Transaction Isolation

- ACID (atomicity, consistency, isolation, durability)
- BASE
- Read Uncommitted
- Read Committed
- Repeatable Read
- Snapshot Isolation
- Serializable
- Dirty read and dirty write
- Non-repeatable read
- Phantom read
- Lost update
- Read skew and write skew
- Adya isolation dependency cycles (`G0`, `G1a–G1c`, `G2-item`, `G2`)
- Causal reverse anomaly

## Concurrency Control

- Multi-Version Concurrency Control / MVCC
- Two-Phase Locking (2PL / strict 2PL)
- Shared, exclusive, and intent locks
- Predicate and index-range / gap locks
- Serializable Snapshot Isolation / SSI
- Optimistic concurrency control (CAS, version numbers)
- Pessimistic locking
- Deadlock detection and wait-for graphs

## Storage Engine Internals

- B-Trees / B+Trees (in-place pages, page splits, latch crabbing)
- LSM-Trees (MemTable, SSTables, Bloom filters, write buffer)
- Compaction strategies (size-tiered, leveled, FIFO)
- Write-Ahead Logging / WAL
- Checkpointing and ARIES recovery
- Read, write, and space amplification
- Buffer pool management and page cache
- Vacuuming and garbage collection
- Row-oriented vs. column-oriented storage (OLTP vs. OLAP, vectorized, RLE, delta)
- Specialized engines (graph, time-series, spatial R-Tree)
- Storage-compute separation and copy-on-write database branching
- Object storage vs. block storage vs. file storage

## Query Optimization

- Cost-based query optimizer
- Selectivity, cardinality estimation, histograms, and statistics
- Parameter sniffing and plan-cache instability
- Covering, composite, partial, and expression indexes (leftmost-prefix rule for composite indexes)
- Clustered vs. secondary indexes
- Full table scan vs. index scan vs. index-only scan
- Join strategies (nested loop, hash join, sort-merge join)
- Query batching and N+1 query elimination
- Set-based operations and selective projection
- Keyset pagination / seek method vs. offset pagination (filter for rows after the last one seen vs. skip a row count, slower the further in)
- Streaming and chunking
- Connection pooling and prepared statements
- Materialized views
- Normalization vs. denormalization (1NF–BCNF normal forms vs. controlled redundancy)
- Natural vs. surrogate keys

## Horizontal Partitioning

- Key-range partitioning
- Hash partitioning
- Consistent hashing and virtual nodes
- Rendezvous hashing
- Online rebalancing / live resharding
- Local vs. global partitioned indexes (document-partitioned vs. term-partitioned)
- Hot-key / hot-partition mitigation and key salting
- Skew detection
- Cross-shard queries and scatter-gather cost

## Online Schema Migration

- `ACCESS EXCLUSIVE` metadata lock-queue amplification and lock timeouts
- Shadow-table online DDL copy and atomic cutover
- Two-phase `NOT VALID` constraint validation
- Concurrent non-blocking index builds
- Checkpointed idempotent throttled backfills
- Dual-write parity reconciliation and shadow-read diffing
