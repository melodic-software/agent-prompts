# Architecture and Data

Modular system structure, non-functional quality attributes, domain modeling, formal verification, data pipelines, messaging, storage engines, caching, and search.

## Vocabulary Index

### Structural Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Software Architecture | [software-architecture.md](software-architecture.md) | Universal | `software-qualities`, `domain-modeling`, `distributed-systems`, `code-craft` | Modular boundaries, architectural styles, coupling/cohesion, and brownfield modernization |
| Software Qualities | [software-qualities.md](software-qualities.md) | Universal | `software-architecture`, `reliability`, `runtime-performance`, `product-requirements` | Runtime and evolution `-ilities`, non-functional quality attributes, and foundational engineering laws |
| Domain Modeling | [domain-modeling.md](domain-modeling.md) | Backend, Universal | `software-architecture`, `databases`, `messaging`, `product-discovery` | Bounded contexts, ubiquitous language, aggregates, value objects, invariants, and events |
| Formal Methods | [formal-methods.md](formal-methods.md) | Systems, PL | `distributed-systems`, `concurrency`, `adversarial-testing`, `programming-languages` | Design by contract, model checking, temporal logic, SMT solvers, and invariant proofs |

### Data and Integration

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Data Engineering | [data-engineering.md](data-engineering.md) | Data, Backend | `databases`, `messaging`, `distributed-systems`, `privacy` | Batch/stream pipelines, lakehouse formats, data contracts, lineage, and quality checks |
| Messaging | [messaging.md](messaging.md) | Backend, Distributed | `distributed-systems`, `data-engineering`, `domain-modeling`, `reliability` | Queues, event streams, delivery semantics, outbox/inbox, sagas, backpressure, and dead-lettering |
| Databases | [databases.md](databases.md) | Backend, Data | `caching`, `data-engineering`, `distributed-systems`, `domain-modeling` | Storage engines, indexing, transactions, isolation levels, query plans, and schema evolution |
| Caching | [caching.md](caching.md) | Backend, Systems | `databases`, `runtime-performance`, `distributed-systems`, `networking` | Cache topologies, eviction, invalidation, stampede prevention, coherence, and TTL strategies |
| Information Retrieval | [information-retrieval.md](information-retrieval.md) | Search, Data | `ai-retrieval`, `databases`, `information-architecture`, `runtime-performance` | Inverted indexes, lexical/vector ranking, ANN search, recall/precision, and evaluation metrics |
