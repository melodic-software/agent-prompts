# Software Architecture

Modular system structure, non-functional quality attributes, domain modeling, asynchronous messaging, and multi-tier caching.

## Vocabulary Index

### Structural Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Software Architecture | [software-architecture.md](software-architecture.md) | Universal | `software-qualities`, `domain-modeling`, `distributed-systems`, `code-craft` | Modular boundaries, architectural styles, coupling/cohesion, evolutionary seams, and brownfield modernization |
| Software Qualities | [software-qualities.md](software-qualities.md) | Universal | `software-architecture`, `reliability`, `runtime-performance`, `product-requirements` | Runtime/evolution quality attributes, non-functional tradeoffs, fitness functions, and engineering laws |
| Domain Modeling | [domain-modeling.md](domain-modeling.md) | Universal, Backend | `software-architecture`, `databases`, `messaging`, `product-discovery` | Bounded contexts, ubiquitous language, aggregates, value objects, invariants, and domain events |

### Integration

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Messaging | [messaging.md](messaging.md) | Backend, Distributed | `distributed-systems`, `data-engineering`, `domain-modeling`, `reliability` | Queues, event streams, delivery semantics, outbox/inbox, sagas, backpressure, and dead-lettering |
| Caching | [caching.md](caching.md) | Backend, Distributed | `databases`, `runtime-performance`, `distributed-systems`, `networking` | Cache topologies, eviction, invalidation, stampede prevention, coherence, and TTL strategies |
