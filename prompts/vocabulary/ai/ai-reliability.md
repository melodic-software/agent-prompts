# AI Reliability

## Model Failure Modes

- Intrinsic vs. extrinsic hallucination (confabulation)
- Sycophancy (agreeing with flawed user premises)
- Uncalibrated confidence and overconfident extrapolation
- Specification gaming and reward hacking
- Mode collapse and repetition loops
- Refusal over-triggering (false-positive refusals)
- Nondeterminism and sampling-temperature sensitivity

## Adversarial Safety and Trust Boundaries

- Instruction-hierarchy enforcement (system, developer, user, data)
- Direct prompt injection and jailbreak resistance
- Indirect prompt injection (retrieved docs, web, tool outputs)
- Hidden-markup indirect injection defense (asymmetric stop-only trust)
- Untrusted-data framing and structural delimiter isolation
- Tool-argument injection
- Confused-deputy prevention
- Artifact-scope confinement (blocking out-of-artifact actions or recipient redirects)
- Data exfiltration and covert-channel prevention
- PII and secret egress filtering
- Input and output guardrail classifiers
- Automated adversarial red-teaming and safety regression suites

## Serving and Runtime Resilience

- Calibrated abstention and selective deferral
- Fail-closed truncated-evidence verification
- Model routing and confidence-based cascading
- Multi-provider failover and hedged request routing
- Fallback chains and graceful deterministic degradation
- Evidence-bound fallback verification (observed proof required before fallback)
- Structured-output schema validation and repair loops
- Upstream model-version pinning and silent-drift detection
- Shadow deployment and canary prompt rollouts
- Time to First Token (TTFT)
- Time Per Output Token (TPOT) and inter-token latency
- Continuous batching
- KV prefix caching
- Speculative decoding latency tradeoffs
- Semantic caching with invalidation and tenant isolation
- Quality-latency-cost SLO budgets
- Per-request timeout budgets
- Token and cost circuit breakers
- Adaptive rate-limit queuing and load shedding
