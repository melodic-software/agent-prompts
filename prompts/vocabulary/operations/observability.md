# Observability

## Telemetry Signals

- Structured logging
- Canonical log lines / high-cardinality wide events
- Metrics (counter, gauge, up-down counter)
- HDR histograms and exponential histograms vs. client-side summaries
- Distributed tracing (trace ID, span ID, parent-child spans)
- Span links, span events, and baggage
- Context propagation (W3C Trace Context)
- Standardized telemetry semantic conventions
- Continuous profiling (CPU, memory, lock, wall-clock)
- Continuous-profiling flamegraph-to-trace correlation
- Crash reporting
- Breadcrumbs / breadcrumb log (small events from before an error, sent with its report; on a web page, links that show where you are)
- Flight recorder (the last seconds of a trace stay in memory and are saved only when something goes wrong)
- Logs-to-traces correlation
- Metric-to-trace exemplars
- Trace-derived RED metrics (span-to-metric aggregation)

## Diagnostic Frameworks

- Four Golden Signals (Latency, Traffic, Errors, Saturation)
- RED method (Rate, Errors, Duration)
- USE method (Utilization, Saturation, Errors)
- Causal and critical-path trace analysis
- High-cardinality, high-dimensionality unknown-unknowns exploration
- Time-series anomaly detection

## Telemetry Governance

- Correlation IDs
- Cardinality control
- Label-explosion prevention
- Head-based sampling
- Tail-based sampling (error and latency biased)
- Adaptive dynamic sampling
- Aggregation and rollup policies
- Telemetry pipelines (collection, enrichment, filtering, redaction)
- Collector-edge PII scrubbing and attribute redaction
- Telemetry backpressure
- Drop-safe telemetry buffering
- Signal-to-noise ratio
- Telemetry unit cost awareness

## Monitoring Vantage Points

- Synthetic monitoring / black-box probing
- Real User Monitoring / RUM
- White-box vs. black-box telemetry
- Glass-box vs. black-box agent observability (each plan, tool call, and state change is traced vs. only the request and final result)
- Heartbeat / dead-man's-switch monitoring
- In-kernel bytecode observability (low-overhead syscall/network tracing)

## Operational Alerting

- Symptom-based paging over cause-based alerts
- SLO burn-rate alerting / multi-window multi-burn-rate alerting (alert when a long and a short window both use up the error budget too fast)
- Alert fatigue prevention
- Actionable runbook links
- Alert deduplication, grouping, and inhibition
