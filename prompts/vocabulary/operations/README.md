# Operations

Cloud infrastructure provisioning, container orchestration, platform engineering, progressive release delivery, site reliability engineering, production observability, and incident management.

## Vocabulary Index

### Cloud Platform

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Infrastructure | [infrastructure.md](infrastructure.md) | Backend, Distributed | `container-orchestration`, `reliability`, `observability`, `networking`, `platform-engineering` | IaC, cloud topology, capacity planning, failure domains, multi-tenancy, and FinOps |
| Container Orchestration | [container-orchestration.md](container-orchestration.md) | Backend, Distributed | `infrastructure`, `operating-systems`, `storage-systems`, `release-engineering` | OCI image hardening, control-plane scheduling, lifecycle probes, autoscaling, service meshes, stateful workloads, and cluster tenancy |
| Platform Engineering | [platform-engineering.md](platform-engineering.md) | Universal, Backend | `developer-experience`, `infrastructure`, `continuous-integration`, `release-engineering` | Internal platforms as products, paved roads, service catalogs, self-service, standards distribution, and adoption metrics |
| Release Engineering | [release-engineering.md](release-engineering.md) | Universal, Backend | `continuous-integration`, `supply-chain-security`, `container-orchestration`, `reliability`, `infrastructure`, `platform-engineering`, `software-architecture` | Progressive delivery, versioning, artifacts, deprecation, migrations, and safe rollbacks |

### Site Reliability

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Reliability | [reliability.md](reliability.md) | Backend, Distributed | `observability`, `distributed-systems`, `infrastructure`, `software-qualities`, `incident-management`, `performance-testing`, `security-operations` | SLOs, error budgets, fault tolerance, graceful degradation, and disaster recovery |
| Observability | [observability.md](observability.md) | Universal, Distributed | `reliability`, `debugging`, `runtime-performance`, `infrastructure`, `incident-management`, `performance-testing`, `security-operations` | Structured logs, metrics, distributed tracing, cardinality control, and actionable alerting |
| Incident Management | [incident-management.md](incident-management.md) | Universal, Distributed | `reliability`, `observability`, `security-operations`, `debugging` | Severity tiers, on-call paging, command roles, status communication, postmortems, action closure, and response drills |
