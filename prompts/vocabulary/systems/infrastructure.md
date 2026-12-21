# Infrastructure

## Infrastructure as Code and Reconciliation

- Infrastructure as Code (IaC)
- Declarative vs. imperative provisioning
- Declarative reconciliation loops (desired vs. observed state)
- Drift detection and remediation
- Immutable infrastructure vs. mutable snowflake servers
- Ephemeral environments
- Policy-as-Code guardrails
- Version-controlled declarative infrastructure workflows
- Idempotent provisioning

## Compute, Containers, and Runtime Hygiene

- Minimal non-root container images
- Distroless / minimal attack-surface base images
- Read-only root filesystems
- Explicit CPU and memory requests and limits
- OOM-kill behavior and cgroup throttling
- Graceful shutdown signal handling (`SIGTERM`)
- In-flight connection draining and pre-stop delays
- Health probes (startup, readiness, liveness without external deps)
- Twelve-Factor runtime configuration and secret injection
- Edge compute / serverless edge execution and scale-to-zero

## Rollout and Lifecycle Operations

- Progressive delivery (canary, blue-green, rolling, ring deployments)
- Dark launching / traffic shadowing
- Reversible rollbacks vs. forward-fix strategy
- Reversible zero-downtime schema and infrastructure migrations

## Capacity, Scaling, and Multi-Tenancy

- Capacity planning and headroom (`N+1` / `N+2` redundancy)
- Horizontal vs. vertical scaling
- Stateless share-nothing instances
- Sticky-session anti-pattern
- Replica-safe scheduled jobs (distributed leases / single-runner claims)
- Autoscaling stability (cooldowns, stabilization windows, hysteresis)
- Predictive vs. reactive scaling
- Failure domains (rack, availability zone, region, cell)
- Multi-tenant runtime isolation models (silo, pool, bridge)
- Noisy-neighbor mitigation
- Resource quotas and limit ranges

## FinOps and Unit Economics

- Unit economics (cost per request, tenant, or transaction)
- Cost allocation and chargeback / showback tagging
- Right-sizing and utilization efficiency
- Commitment vs. on-demand vs. interruptible capacity
- Storage tiering and lifecycle policies
- Network egress and cross-zone traffic cost awareness
- Idle resource reclamation
- FinOps anomaly detection
