# Operations

Cloud infrastructure provisioning, container orchestration, progressive release delivery, site reliability engineering, and production observability.

## Vocabulary Index

### Cloud Platform

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Infrastructure | [infrastructure.md](infrastructure.md) | Backend, Distributed | `container-orchestration`, `reliability`, `observability`, `networking` | IaC, cloud topology, capacity planning, failure domains, multi-tenancy, and FinOps |
| Container Orchestration | [container-orchestration.md](container-orchestration.md) | Backend, Distributed | `infrastructure`, `operating-systems`, `storage-systems`, `release-engineering` | OCI image hardening, control-plane scheduling, lifecycle probes, autoscaling, service meshes, stateful workloads, and cluster tenancy |
| Release Engineering | [release-engineering.md](release-engineering.md) | Universal, Backend | `continuous-integration`, `container-orchestration`, `reliability`, `infrastructure` | Progressive delivery, versioning, artifacts, deprecation, migrations, and safe rollbacks |

### Site Reliability

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Reliability | [reliability.md](reliability.md) | Backend, Distributed | `observability`, `distributed-systems`, `infrastructure`, `software-qualities` | SLOs, error budgets, fault tolerance, graceful degradation, disaster recovery, and incident ops |
| Observability | [observability.md](observability.md) | Universal, Distributed | `reliability`, `debugging`, `runtime-performance`, `infrastructure` | Structured logs, metrics, distributed tracing, cardinality control, and actionable alerting |
