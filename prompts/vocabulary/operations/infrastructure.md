# Infrastructure

## Infrastructure as Code and Reconciliation

- Infrastructure as Code (IaC)
- IaC state locking, remote backends, and state partitioning
- Declarative vs. imperative provisioning
- Declarative reconciliation loops (desired vs. observed state)
- Drift detection and remediation
- Immutable infrastructure vs. mutable snowflake servers
- Golden image pipelines and baked immutable artifacts
- Ephemeral environments
- Policy-as-Code guardrails
- Policy split-brain (divergent gate rules across local, review, and merge stages)
- Version-controlled declarative infrastructure workflows
- Idempotent provisioning
- Secret-zero bootstrap and runtime workload credential injection

## Cloud Topology, Capacity, and Multi-Tenancy

- Twelve-Factor runtime configuration and secret injection
- Edge compute / serverless edge execution and scale-to-zero
- Capacity planning and headroom (`N+1` / `N+2` redundancy)
- Horizontal vs. vertical scaling
- Stateless share-nothing instances
- Sticky-session anti-pattern
- Replica-safe scheduled jobs (distributed leases / single-runner claims)
- Predictive vs. reactive scaling
- Failure domains (rack, availability zone, region, cell)
- Cell-based deployment stamps and regional blast-radius isolation
- Control-plane vs. data-plane operational separation
- Multi-tenant runtime isolation models (silo, pool, bridge)
- Noisy-neighbor mitigation

## FinOps and Unit Economics

- Unit economics (cost per request, tenant, or transaction)
- Cost allocation and chargeback / showback tagging
- Right-sizing and utilization efficiency
- Commitment vs. on-demand vs. interruptible capacity
- Storage tiering and lifecycle policies
- Network egress and cross-zone traffic cost awareness
- Idle resource reclamation
- FinOps anomaly detection
