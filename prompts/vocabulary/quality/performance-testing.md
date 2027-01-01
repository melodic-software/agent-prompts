# Performance Testing

## Workload Modeling

- Operational profile (which kinds of user perform which operations, and how often)
- Load profile (the ramp-up, plateau, and ramp-down of load across a test)
- Open-loop vs. closed-loop load generation
- Partly-open workloads (sessions arrive freely, but each sends its next request only after a response)
- Think time vs. pacing (the pause between one user's steps vs. the fixed interval between iteration starts)
- Random vs. evenly spaced arrivals (bursts expose queuing that a steady beat hides)
- Synthetic traffic vs. production-traffic replay (scripted requests vs. captured real ones with private data removed)
- Production-shaped data volume and key skew

## Load Test Types

- Load testing at expected peak
- Stress testing beyond specified limits
- Soak / endurance testing (long steady load that exposes leaks, exhaustion, and drift)
- Spike testing (a sudden surge, then a return to normal load)
- Breakpoint testing (load climbs until a stated limit fails)
- Scalability testing (how completed work changes as load and resources grow)
- Overload recovery testing (whether service returns unaided once load falls)

## Generator Integrity

- Coordinated omission
- Intended-start latency timing (the clock starts when a request was due, not when it was sent)
- Load-generator saturation checks
- Achieved vs. requested arrival rate

## Measurement Validity

- Warm-up exclusion window (compilation, caches, and connection pools settle before measurement starts)
- Steady-state detection (checked from the data, because some runs never settle)
- Repeated-run variance and confidence intervals
- Accuracy vs. precision (results close to the true value vs. close to one another; averaging runs evens out scatter, never a steady miss; calibration can fix that)
- Comparable baselines and production-representative workloads
- Micro- vs. macro-benchmarking
- Active benchmarking (the system is analyzed during the run to confirm what limits it)

## Saturation Analysis

- Interactive Response Time Law (Little's Law with think time: response time is users divided by throughput, minus think time)
- Saturation knee vs. throughput collapse (latency turns sharply upward vs. completed work falls as load rises)
- Histogram merging vs. averaged percentiles (an average of per-host percentiles is not a percentile)
- Operating envelope (the range of load in which a system still meets its performance objectives)

## Regression Gating

- Absolute objectives vs. baseline-relative thresholds
- Same-build comparison runs measuring the noise floor
- Changepoint detection across commit history
- Performance regression bisection
