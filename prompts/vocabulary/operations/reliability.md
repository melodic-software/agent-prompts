# Reliability

## Service Objectives and Error Budgets

- Service Level Indicators (SLIs)
- Service Level Objectives (SLOs)
- Service Level Agreements (SLAs)
- Error budgets and error-budget policies
- Multi-window multi-burn-rate alerting
- Composite availability math (serial vs. parallel dependencies)
- Hard vs. soft dependency availability budgets
- Availability nines and downtime budgets
- Production Readiness Reviews (PRR)
- Toil vs. engineering work
- Empirical baselines over aspirational targets
- Mean Time to Detect (MTTD) and Mean Time to Mitigate (MTTM)

## Failure Containment and Resilience

- Cascading failures
- Metastable failures
- Gray failures (partial silent degradation)
- Retry storms and positive feedback loops
- Circuit breakers (closed, open, half-open)
- Bulkheads (thread-pool, connection-pool, process, cell isolation)
- Bounded queues
- Explicit resource lifecycles
- Timeout budgets and deadline propagation
- Fail-fast semantics
- Handshaking and health-based admission

## Overload and Graceful Degradation

- Priority-based load shedding
- LIFO vs. FIFO overload queue management
- Controlled Delay (CoDel) queue management
- Adaptive concurrency limits (AIMD, gradient)
- Graceful degradation and brownouts
- Static stability (data plane survives control-plane outage)
- Fail-static last-known-good configuration
- Verified fallback paths under load
- Shuffle sharding

## Chaos Engineering and Disaster Recovery

- Chaos engineering and steady-state hypotheses
- Fault injection (latency, packet loss, blackout, resource exhaustion)
- Blast-radius bounding and abort switches
- GameDays, Wheel of Misfortune, and disaster recovery drills
- Endurance/soak and breakpoint load profiling
- Synthetic production canary transactions
- Recovery Point Objective (RPO) and Recovery Time Objective (RTO)
- Active-active vs. active-passive topologies
- Warm standby, pilot light, and cold backup
- Multi-zone vs. multi-region failover and split-brain prevention
- Automated backup integrity verification and restore drills
- Point-in-time recovery (PITR) for data corruption

## Incident Response and Learning

- Incident Command System (Commander, Comms, Ops, Scribe)
- Severity classification and status communication cadence
- Mitigation-first triage over root-cause-first debugging
- Operational runbooks
- Blameless postmortems (contributing factors over human-error blame)
- Systemic follow-up actions and closure tracking
- Crash reporting and regression bisection
