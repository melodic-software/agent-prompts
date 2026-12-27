# Stream Processing

## Streaming Architectures

- Batch vs. stream vs. micro-batch processing
- Lambda vs. Kappa architecture
- Stateful stream processing
- Stream-table duality
- Changelog streams and upsert-stream encoding (insert, update-before, update-after, and delete delta records)

## Event Time Semantics

- Event time vs. ingestion time vs. processing time
- Watermarks (monotonically advancing event-time completeness heuristics)
- Watermark idleness detection and source alignment (preventing stalled or fast partitions from skewing global time)
- Tumbling windows
- Hopping windows (fixed-slide)
- Sliding windows
- Session windows
- Window trigger firing and accumulation modes (discarding, accumulating, and retracting pane emissions)
- Late-arriving data (allowed lateness, side outputs, retractions)
- Stream-stream vs. stream-table joins

## Operator State Management

- Operator state and checkpointing (Chandy-Lamport barriers)
- Aligned vs. unaligned checkpoint barriers (strict barrier alignment vs. in-flight buffer capture under backpressure)
- Incremental checkpointing vs. full savepoints (delta state recovery vs. portable snapshots for topology upgrades)
- Heap-resident vs. disk-backed embedded state backends (in-memory latency vs. out-of-core LSM state capacity)
- Operator state TTL expiration and background compaction (bounding keyed state growth across unbounded streams)
- Key-group elastic rescaling (remapping deterministic key-group ranges across operator parallelism changes)

## Stream Execution Resilience

- Credit-based operator backpressure (downstream buffer-credit signaling throttling upstream shuffle channels)
- Two-stage local-global pre-aggregation and salted keyed shuffles (splitting hot-key skew before global merge)
- Stateful cooperative partition rebalance and warm standby replicas (preserving local state affinity to avoid stop-the-world restores)
- Transactional two-phase commit sinks vs. idempotent upsert sinks (checkpoint-aligned pre-commit vs. deterministic overwrite)
