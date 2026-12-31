# Reliability

## Service Objectives

- Service Level Indicators / SLIs
- Service Level Objectives / SLOs
- Service Level Agreements / SLAs
- Error budgets and error-budget policies
- Error-budget burn rate (how fast a service uses up its error budget, relative to its SLO)
- Composite availability math (serial vs. parallel dependencies)
- Hard vs. soft dependency availability budgets
- Availability nines and downtime budgets
- Production Readiness Reviews / PRR
- Toil vs. engineering work
- Empirical baselines over aspirational targets
- Design basis / design load (the worst case a system is built for, stated with how rarely it is expected; decide as well what happens beyond it)

## Failure Containment

- Single point of failure / SPOF (a part, tool, step, or person whose loss stops everything because there is no backup; find each one, then add a spare or a second path)
- Cascading failures vs. common-cause failure (one breakdown overloads or damages the next vs. one event breaks several parts at once, identical spares included)
- Metastable failures
- Gray failures (partial silent degradation)
- Retry storms and positive feedback loops
- Circuit breakers (closed, open, half-open: calls to a failing service are cut off; in planning, a time limit that ends a project)
- Bulkheads (thread-pool, connection-pool, process, cell isolation)
- Bounded queues
- Explicit resource lifecycles
- Timeout budgets and deadline propagation
- Fail-fast semantics
- Fail-safe design (when a part fails, the system ends in its least harmful state, as when lost power sets the brakes; ask this of every part)
- Handshaking and health-based admission

## Overload Protection

- Priority-based load shedding
- LIFO vs. FIFO overload queue management
- Controlled Delay / CoDel queue management
- Adaptive concurrency limits (AIMD, gradient)
- Graceful degradation and brownouts
- Static stability (data plane survives control-plane outage)
- Fail-static last-known-good configuration
- Verified fallback paths under load
- Shuffle sharding

## Chaos Engineering

- Chaos engineering and steady-state hypotheses
- Fault injection (latency, packet loss, blackout, resource exhaustion; into a running system)
- Blast-radius bounding and abort switches
- Synthetic production canary transactions (scripts act like a customer on a schedule; not a canary release)

## Disaster Recovery

- Recovery Point Objective and Recovery Time Objective (RPO, RTO)
- Active-active vs. active-passive topologies
- Warm standby, pilot light, and cold backup
- Multi-zone vs. multi-region failover and split-brain prevention
- Automated backup integrity verification and restore drills
- Disaster recovery failover drills
- Point-in-time recovery / PITR for data corruption
