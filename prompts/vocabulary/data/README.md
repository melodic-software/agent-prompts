# Data Systems

Transactional storage engines, data pipelines, stateful stream processing, analytical modeling, and lexical/vector information retrieval.

## Vocabulary Index

### Storage

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Databases | [databases.md](databases.md) | Backend, Distributed | `caching`, `data-engineering`, `stream-processing`, `analytics-modeling`, `distributed-systems`, `domain-modeling` | Storage engines, indexing, transactions, isolation levels, query plans, and online schema evolution |

### Processing

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Data Engineering | [data-engineering.md](data-engineering.md) | Backend, Distributed | `databases`, `stream-processing`, `analytics-modeling`, `messaging`, `integration-patterns`, `distributed-systems`, `privacy` | Data ingestion, CDC, backfills, lakehouse storage formats, data contracts, lineage, and data governance |
| Stream Processing | [stream-processing.md](stream-processing.md) | Backend, Distributed, Realtime | `data-engineering`, `messaging`, `distributed-systems`, `databases` | Stateful dataflow architectures, event-time watermarks, windowing, checkpointing, backpressure, and transactional sinks |

### Analytics

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Analytics Modeling | [analytics-modeling.md](analytics-modeling.md) | Backend, Distributed | `data-engineering`, `databases`, `data-visualization`, `experimentation` | Dimensional star/snowflake schemas, Data Vault, fact grain, slowly changing dimensions, transformation DAGs, and semantic layers |

### Search

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Information Retrieval | [information-retrieval.md](information-retrieval.md) | Backend, AI | `ai-retrieval`, `databases`, `information-architecture`, `runtime-performance` | Inverted indexes, lexical/vector ranking, ANN search, recall/precision, and evaluation metrics |
