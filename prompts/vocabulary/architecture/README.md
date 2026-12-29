# Software Architecture

Modular system structure, non-functional quality attributes, domain modeling, asynchronous messaging, integration patterns, and multi-tier caching.

## Vocabulary Index

### Structural Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Software Architecture | [software-architecture.md](software-architecture.md) | Universal | `software-qualities`, `domain-modeling`, `distributed-systems`, `code-craft`, `release-engineering` | Modular boundaries, architectural styles, coupling/cohesion, product families and variation points, proof of reuse, evolutionary seams, and brownfield modernization |
| Software Qualities | [software-qualities.md](software-qualities.md) | Universal | `software-architecture`, `reliability`, `runtime-performance`, `product-requirements` | Runtime/evolution quality attributes, non-functional tradeoffs, and engineering laws |
| Domain Modeling | [domain-modeling.md](domain-modeling.md) | Universal, Backend | `software-architecture`, `databases`, `messaging`, `integration-patterns`, `product-discovery` | Bounded contexts, ubiquitous language, aggregates, value objects, invariants, and domain events |

### Integration

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Messaging | [messaging.md](messaging.md) | Backend, Distributed | `distributed-systems`, `data-engineering`, `stream-processing`, `domain-modeling`, `integration-patterns`, `reliability` | Queues, event streams, delivery semantics, outbox/inbox, sagas, backpressure, and dead-lettering |
| Integration Patterns | [integration-patterns.md](integration-patterns.md) | Backend, Distributed | `messaging`, `api-design`, `domain-modeling`, `data-engineering` | Routing, transformation, state-transfer boundaries, sync/async contracts, and webhook consumption |
| Caching | [caching.md](caching.md) | Backend, Distributed | `databases`, `runtime-performance`, `distributed-systems`, `networking` | Cache topologies, eviction, invalidation, stampede prevention, coherence, and TTL strategies |
