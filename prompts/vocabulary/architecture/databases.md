# Databases

## Transactions and Isolation Anomalies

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
- Causal reverse anomaly

## Concurrency Control

- Multi-Version Concurrency Control (MVCC)
- Two-Phase Locking (2PL / strict 2PL)
- Shared, exclusive, and intent locks
- Predicate and index-range / gap locks
- Serializable Snapshot Isolation (SSI)
- Optimistic concurrency control (CAS, version numbers, ETags)
- Pessimistic locking
- Deadlock detection and wait-for graphs
- Idempotency keys
- Natural vs. surrogate keys

## Storage Engine Internals

- B-Trees / B+Trees (in-place pages, page splits, latch crabbing)
- LSM-Trees (MemTable, SSTables, Bloom filters, write buffer)
- Compaction strategies (size-tiered, leveled, FIFO)
- Write-Ahead Logging (WAL)
- Checkpointing and ARIES recovery
- Read, write, and space amplification
- Buffer pool management and page cache
- Vacuuming and garbage collection
- Row-oriented (OLTP) vs. column-oriented (OLAP, vectorized, RLE, delta)
- Storage-compute separation and copy-on-write database branching
- Object storage vs. block storage vs. file storage

## Query Planning and Indexing

- Cost-based query optimizer
- Selectivity, cardinality estimation, histograms, and statistics
- Covering, composite (leftmost prefix), partial, and expression indexes
- Clustered vs. secondary indexes
- Full table scan vs. index scan vs. index-only scan
- Join strategies (nested loop, hash join, sort-merge join)
- Query batching and N+1 query elimination
- Set-based operations and selective projection
- Keyset / cursor-based pagination vs. offset pagination
- Streaming and chunking
- Connection pooling and prepared statements
- Materialized views
- Normalization (1NF–BCNF) vs. denormalization

## Partitioning and Sharding

- Key-range partitioning
- Hash partitioning
- Consistent hashing and virtual nodes
- Rendezvous hashing
- Online rebalancing / live resharding
- Local (document-partitioned) vs. global (term-partitioned) indexes
- Hot-key / hot-partition mitigation and key salting
- Skew detection
- Cross-shard queries and scatter-gather cost
