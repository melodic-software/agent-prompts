# Reliability, SRE, Observability, and Delivery Vocabulary

Read when designing production resilience, SLOs and alerting, telemetry and observability, safe deployment pipelines, infrastructure/cloud operations, capacity and cost efficiency, disaster recovery, or incident response.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Reliability Engineering and Service Objectives](#reliability-engineering-and-service-objectives)
- [Production Stability and Resilience Patterns](#production-stability-and-resilience-patterns)
- [Observability and Telemetry Craft](#observability-and-telemetry-craft)
- [Delivery, Infrastructure, and Runtime Operations](#delivery-infrastructure-and-runtime-operations)
- [Capacity, FinOps, Disaster Recovery, and Incidents](#capacity-finops-disaster-recovery-and-incidents)

## Reliability Engineering and Service Objectives

- **Service objectives and budgets:** Service Level Indicators (SLIs), Service Level Objectives (SLOs), Service Level Agreements (SLAs), error budgets and error-budget policies, multi-window multi-burn-rate alerting, composite availability math (serial vs. parallel dependency chains), toil vs. engineering work.
- **Delivery and recovery metrics:** DORA metrics (deployment frequency, lead time for changes, change failure rate / CFR, failed deployment recovery time / MTTR), Mean Time to Detect (MTTD), empirical baselines over aspirational availability targets.

## Production Stability and Resilience Patterns

- **Failure containment:** Cascading failures and metastable failures, circuit breakers (closed, open, half-open), bulkheads (thread-pool, connection-pool, process, and cell isolation), bounded queues and explicit resource lifecycles, timeout budgets and deadline propagation.
- **Overload and degradation:** Priority-based load shedding (CoDel), adaptive concurrency limits (AIMD / gradient), graceful degradation and brownouts (shedding non-essential features), static stability (data plane continues operating when control plane fails), fail-static last-known-good configuration, chaos engineering, fault injection, and GameDays.

## Observability and Telemetry Craft

- **Signals and frameworks:** Structured logging, canonical log lines / high-cardinality wide events, metrics (counter, gauge, HDR and exponential histograms vs. client-side summary pitfalls), distributed tracing (trace ID, span ID, baggage, W3C Trace Context propagation), Golden Signals (Latency, Traffic, Errors, Saturation), RED method (Rate, Errors, Duration for services) vs. USE method (Utilization, Saturation, Errors for resources).
- **Signal quality and cost control:** Correlation IDs, cardinality control and explosion prevention, head-based vs. tail-based sampling, metric-to-trace exemplars, continuous profiling, synthetic monitoring/probing vs. Real User Monitoring (RUM), signal-to-noise ratio, symptom-based paging over cause-based alert fatigue.

## Delivery, Infrastructure, and Runtime Operations

- **Progressive delivery and release safety:** Immutable build artifacts (build once, promote across environments), progressive delivery (canary releases, blue-green deployment, rolling updates, ring deployments), feature flags (release toggles, operational kill switches, experiment toggles with explicit expiration), dark launching / traffic shadowing, reversible rollbacks vs. forward-fix strategy, reversible zero-downtime migrations.
- **Infrastructure and runtime hygiene:** Infrastructure as Code (IaC), declarative reconciliation loops and drift detection, immutable infrastructure, minimal non-root container images, read-only root filesystems, explicit CPU/memory requests and limits, graceful shutdown signal handling and in-flight connection draining, health probes (startup, readiness vs. liveness — keeping external dependencies out of liveness probes to prevent restart cascades).

## Capacity, FinOps, Disaster Recovery, and Incidents

- **Capacity and unit economics:** Capacity planning and headroom (`N+1` / `N+2` redundancy), load testing, autoscaling stability (cooldowns, predictive vs. reactive), FinOps and unit economics (cost per request, cost per tenant, right-sizing, storage tiering, egress and telemetry cost awareness).
- **Disaster recovery and incidents:** Recovery Point Objective (RPO) and Recovery Time Objective (RTO), active-active vs. active-passive topologies, warm standby / pilot light, automated backup restore drills, incident command roles, blameless postmortems (contributing factors over single-root-cause or human-error blame), systemic follow-up actions, crash reporting, and regression bisection.
