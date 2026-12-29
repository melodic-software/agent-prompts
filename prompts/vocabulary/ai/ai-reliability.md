# AI Reliability

## Model Failure Modes

- Intrinsic vs. extrinsic hallucination (confabulation)
- Sycophancy (agreeing with flawed user premises)
- Uncalibrated confidence and overconfident extrapolation
- Out-of-distribution input / OOD (a case unlike the training data, such as an odd angle or rare thing; the model can be sure and wrong, so add a reference or human check)
- Mode collapse and repetition loops
- Refusal over-triggering (false-positive refusals)
- Nondeterminism and sampling-temperature sensitivity
- Silent context-truncation degradation on long inputs

## Request Routing

- Model routing and confidence-based cascading
- Multi-provider failover and hedged request routing
- Fallback chains and graceful deterministic degradation
- Evidence-bound fallback verification (observed proof required before fallback)

## Output Recovery

- Calibrated abstention and selective deferral
- Fail-closed truncated-evidence verification
- Structured-output schema validation and repair loops
- Streaming partial-response recovery and idempotent retries

## Serving Governance

- Open-weight vs. closed model (you can download and run your own copy, within its license, and it stays as it is, vs. the provider runs it and may change or retire it)
- Upstream model-version pinning and silent-drift detection
- Shadow deployment and canary prompt rollouts
- Semantic caching with invalidation and tenant isolation
- Quality-latency-cost SLO budgets
- Per-request timeout budgets
- Token and cost circuit breakers
- Adaptive rate-limit queuing and load shedding
- Priority queuing separating interactive traffic from async batch jobs
- Deterministic trace and seed capture for incident reproduction
