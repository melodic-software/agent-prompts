# Data Engineering

## Data Ingestion

- Log-based Change Data Capture / CDC
- Trigger-based vs. query-based polling CDC
- Initial snapshot plus incremental log tailing
- Full refresh vs. incremental append vs. upsert / merge
- Idempotent ingestion
- Event-log replayability
- Backfill orchestration and idempotent backfills
- Dual-read / dual-write verification

## Lakehouse Storage

- Medallion / staged curation layers (raw/bronze, silver, gold)
- Open lakehouse table formats (ACID snapshots, time travel)
- Write-Audit-Publish / WAP staging branches
- Copy-on-write vs. merge-on-read deletion vectors (CoW vs. MoR)
- Partition evolution, small-file compaction, and Z-ordering / clustering

## Data Governance

- Data contracts (producer-consumer schema, freshness, and semantic SLAs)
- Schema evolution and versioning (backward, forward, full compatibility)
- Schema-on-write vs. schema-on-read
- Column-level and table-level data lineage (impact and root-cause tracking)
- Data catalog and domain ownership
- Data quality (completeness, freshness, accuracy, uniqueness, validity)
- Data observability and anomaly detection
- Quarantine / dead-letter datasets
- Data mesh (domain ownership, data-as-a-product, federated governance)
