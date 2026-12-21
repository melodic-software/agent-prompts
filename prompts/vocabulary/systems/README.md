# Systems and Security

Distributed coordination, infrastructure, reliability engineering, observability, networking, concurrency, threat modeling, identity, privacy, and cryptography.

## Vocabulary Index

### Concurrency and Reliability

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Distributed Systems | [distributed-systems.md](distributed-systems.md) | Systems, Backend | `concurrency`, `messaging`, `reliability`, `formal-methods` | Consensus, replication, consistency models, partitioning, clocks, and failure modes |
| Infrastructure | [infrastructure.md](infrastructure.md) | Ops, Cloud | `reliability`, `observability`, `networking`, `release-engineering` | IaC, containers, scheduling, networking fabrics, capacity planning, and cloud cost efficiency |
| Reliability | [reliability.md](reliability.md) | SRE, Systems | `observability`, `distributed-systems`, `infrastructure`, `software-qualities` | SLOs, error budgets, fault tolerance, graceful degradation, disaster recovery, and incident ops |
| Observability | [observability.md](observability.md) | SRE, Systems | `reliability`, `debugging`, `runtime-performance`, `infrastructure` | Structured logs, metrics, distributed tracing, cardinality control, and actionable alerting |
| Networking | [networking.md](networking.md) | Systems, Backend | `distributed-systems`, `security`, `video-streaming`, `multiplayer-netcode` | Transport protocols, TLS, congestion control, DNS, proxying, load balancing, and wire efficiency |
| Concurrency | [concurrency.md](concurrency.md) | Systems, Runtime | `distributed-systems`, `runtime-performance`, `formal-methods`, `audio-dsp` | Synchronization, lock-free structures, async runtimes, structured concurrency, and race hazards |

### Security and Trust

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Security | [security.md](security.md) | Universal, Systems | `identity`, `cryptography`, `privacy`, `adversarial-testing` | Threat modeling, trust boundaries, vulnerability classes, sandboxing, and supply-chain defense |
| Identity | [identity.md](identity.md) | Security, Backend | `security`, `cryptography`, `privacy`, `api-design` | Authentication, authorization models, session/token lifecycles, federation, and least privilege |
| Privacy | [privacy.md](privacy.md) | Security, Product | `security`, `identity`, `ethical-design`, `data-engineering` | Data minimization, anonymization, consent, retention lifecycles, and regulatory controls |
| Cryptography | [cryptography.md](cryptography.md) | Security, Systems | `security`, `identity`, `networking`, `privacy` | AEAD, key management, signatures, hashing, password storage, and protocol hygiene |
