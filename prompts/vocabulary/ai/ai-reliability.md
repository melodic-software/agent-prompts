# AI Reliability

## Model Failure Modes

- Intrinsic vs. extrinsic hallucination (confabulation)
- Sycophancy (agreeing with flawed user premises)
- Uncalibrated confidence and overconfident extrapolation
- Mode collapse and repetition loops
- Refusal over-triggering (false-positive refusals)
- Nondeterminism and sampling-temperature sensitivity
- Silent context-truncation degradation on long inputs

## Routing, Fallbacks, and Output Repair

- Calibrated abstention and selective deferral
- Fail-closed truncated-evidence verification
- Model routing and confidence-based cascading
- Multi-provider failover and hedged request routing
- Fallback chains and graceful deterministic degradation
- Evidence-bound fallback verification (observed proof required before fallback)
- Structured-output schema validation and repair loops
- Streaming partial-response recovery and idempotent retries

## Runtime Resilience and Cost Governance

- Upstream model-version pinning and silent-drift detection
- Shadow deployment and canary prompt rollouts
- Semantic caching with invalidation and tenant isolation
- Quality-latency-cost SLO budgets
- Per-request timeout budgets
- Token and cost circuit breakers
- Adaptive rate-limit queuing and load shedding
- Priority queuing separating interactive traffic from async batch jobs
- Deterministic trace and seed capture for incident reproduction
