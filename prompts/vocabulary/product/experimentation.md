# Experimentation

## Metric Architecture and Product Analytics

- North Star metric
- Actionable input drivers vs. vanity metrics
- Overall Evaluation Criterion (OEC)
- Guardrail and counter-metrics
- Goodhart's Law
- Leading vs. lagging indicators
- Stickiness (`DAU/MAU` ratio) and power-user L-ness curve
- N-day, unbounded, and bracket retention
- Kaplan–Meier survival and churn curves
- Activation and conversion funnels
- Multi-touch attribution modeling

## Controlled Experimentation Design

- Hypothesis-driven A/B testing (falsifiable prediction, OEC, stopping rule)
- Randomization unit (user, session, cluster, geo)
- Triggered analysis (filtering evaluation to exposed units)
- Statistical power and Minimum Detectable Effect (MDE)
- Ratio metrics and delta-method variance
- Confidence intervals and p-value hygiene
- A/A validation test
- Interleaving experiments (ranking and search evaluation)
- Multi-armed bandits

## Statistical Pitfalls and Integrity

- Sample Ratio Mismatch (SRM)
- Peeking and optional-stopping inflation
- Sequential testing
- Multiple-testing correction (Bonferroni, Benjamini–Hochberg)
- Variance reduction (CUPED)
- Novelty and primacy effects
- Simpson's paradox
- Network interference and spillover (cluster randomization)

## Quasi-Experiments and Learning Loops

- Geo-lift and switchback quasi-experiments
- Difference-in-differences (DiD) causal estimation
- Holdout groups and long-term effect measurement
- Qualitative-plus-quantitative post-launch outcome reviews
- Structured customer feedback loops
