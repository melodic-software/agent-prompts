# Observability and Controls

Read when designing diagnostics, reproducing failures, sharing a running app with agents, setting quality targets or evaluating performance.

## White-Box Parity

- **Expose every human action programmatically.** Give agents and people in the same role identical commands and observable state under the same authorization checks. Verify that both routes produce the same events and state changes from the same inputs.
- **Make the running system inspectable.** Expose machine-readable state, configuration, inputs, events and debug diagnostics in development and test builds. Authenticate production access. Keep security, permission and cost controls outside live tuning.
- **Support live collaboration.** Let people and agents adjust feature flags and parameters in real time through toggles, sliders and typed inspectors. Show both parties the results. Provide native in-app overlays to draw, point, click to target and annotate. Send the selected object, coordinates, state and notes directly to the agent as structured feedback.

## Telemetry and Deterministic Replay

- **Scrub secrets and PII at capture.** Apply the same filters to diagnostics, recordings and overlay feedback before storage or transmission.
- **Correlate signals.** Emit OpenTelemetry logs, metrics and traces with consistent identifiers and units. Surface degraded dependencies. Bound cardinality, cost and retention. Profile CPU, memory, GPU and media pipelines continuously.
- **Reproduce a run.** Record granular inputs, interactions, world state, software and content versions, configuration and nondeterministic inputs such as clock values and random seeds. Preserve event order for deterministic replay. Diff state and events across runs to locate the first divergence.

## Measurable Quality and Performance

- **Specify measurable quality attributes.** For each outcome, state scope, conditions, observable acceptance criterion, supporting evidence or assumptions, priority and verification method. Separate measured baselines from targets. Avoid unrequested compliance or service-level commitments.
- **Eliminate structural waste.** Check for N+1 queries, repeated loop I/O, serialized independent calls, unbounded loads, blocked hot or async threads, unpooled clients, leaked handles, listeners or timers, and accidental superlinear scans.
- **Measure before tuning or caching.** Profile representative workloads for `p95` and `p99` latency, throughput and allocations. Compare equivalent work against a baseline or mark the comparison `UNVERIFIED:`. Rule out host load, warmup and error-rate differences before naming the bottleneck. Report regressions alongside gains.
