# Observability

## Telemetry Signals

- Structured logging
- Canonical log lines / high-cardinality wide events
- Metrics (counter, gauge, up-down counter)
- HDR histograms and exponential histograms vs. client-side summaries
- Distributed tracing (trace ID, span ID, parent-child spans)
- Span links, span events, and baggage
- Context propagation (W3C Trace Context)
- Continuous profiling (CPU, memory, lock, wall-clock)
- Logs-to-traces correlation
- Metric-to-trace exemplars

## Diagnostic Frameworks

- Four Golden Signals (Latency, Traffic, Errors, Saturation)
- RED method (Rate, Errors, Duration)
- USE method (Utilization, Saturation, Errors)
- Causal and critical-path trace analysis
- High-cardinality, high-dimensionality unknown-unknowns exploration
- Anomaly detection

## Signal Quality and Cost Control

- Correlation IDs
- Cardinality control
- Label-explosion prevention
- Head-based sampling
- Tail-based sampling (error and latency biased)
- Adaptive dynamic sampling
- Aggregation and rollup policies
- Telemetry pipelines (collection, enrichment, filtering, redaction)
- Telemetry backpressure
- Drop-safe telemetry buffering
- Signal-to-noise ratio
- Telemetry unit cost awareness

## Probing, Visibility, and Alerting

- Synthetic monitoring / black-box probing
- Real User Monitoring (RUM)
- White-box vs. black-box telemetry
- Heartbeat / dead-man's-switch monitoring
- Symptom-based paging over cause-based alerts
- Alert fatigue prevention
- Actionable runbook links
- Alert deduplication, grouping, and inhibition
- In-kernel bytecode observability (low-overhead syscall/network tracing)
