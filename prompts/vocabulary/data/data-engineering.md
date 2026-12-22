# Data Engineering

## Batch and Stream Processing

- Batch vs. stream vs. micro-batch processing
- Lambda vs. Kappa architecture
- Stateful stream processing
- Operator state and checkpointing (Chandy-Lamport barriers)
- Event time vs. ingestion time vs. processing time
- Tumbling windows
- Hopping (fixed-slide) windows
- Sliding windows
- Session windows
- Watermarks
- Late-arriving data (allowed lateness, side outputs, retractions)
- Stream-table duality
- Stream-stream vs. stream-table joins

## Ingestion and Change Data Capture

- Log-based Change Data Capture (CDC)
- Trigger-based vs. query-based polling CDC
- Initial snapshot plus incremental log tailing
- Full refresh vs. incremental append vs. upsert / merge
- Idempotent ingestion
- Event-log replayability
- Backfill orchestration and idempotent backfills
- Dual-read / dual-write verification

## Data Modeling and Lakehouse Storage

- Dimensional modeling (Kimball)
- Star schema vs. snowflake schema
- Fact tables (transactional, periodic snapshot, accumulating snapshot)
- Dimension tables and conformed dimensions
- Slowly Changing Dimensions (SCD Types 1, 2, 3, 4, 6)
- Data Vault (hubs, links, satellites)
- Medallion / staged curation layers (raw/bronze, silver, gold)
- Open lakehouse table formats (ACID snapshots, time travel)
- Write-Audit-Publish (WAP) staging branches
- Copy-on-write (CoW) vs. merge-on-read (MoR) deletion vectors
- Partition evolution, small-file compaction, and Z-ordering / clustering

## Contracts, Governance, and Quality

- Data contracts (producer-consumer schema, freshness, and semantic SLAs)
- Schema evolution and versioning (backward, forward, full compatibility)
- Schema-on-write vs. schema-on-read
- Column-level and table-level data lineage (impact and root-cause tracking)
- Data catalog and domain ownership
- Data quality (completeness, freshness, accuracy, uniqueness, validity)
- Data observability and anomaly detection
- Quarantine / dead-letter datasets
- Data mesh (domain ownership, data-as-a-product, federated governance)
- Semantic / metrics layer
