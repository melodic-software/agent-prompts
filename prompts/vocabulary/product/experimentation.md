# Experimentation

## Metric Architecture

- North Star metric
- Actionable input drivers vs. vanity metrics
- Overall Evaluation Criterion / OEC
- Guardrail and counter-metrics
- Goodhart's Law
- Leading vs. lagging indicators

## Product Analytics

- Stickiness `DAU/MAU` ratio and power-user L-ness curve
- N-day, unbounded, and bracket retention
- Kaplan–Meier survival and churn curves
- Activation and conversion funnels
- Multi-touch attribution modeling

## Controlled Experimentation Design

- Hypothesis-driven A/B testing (falsifiable prediction, OEC, stopping rule)
- Randomization unit (user, session, cluster, geo)
- Triggered analysis (limits the evaluation, in every arm, to units whose experience the change did or would have altered)
- Statistical power and Minimum Detectable Effect / MDE
- Ratio metrics and delta-method variance
- Confidence intervals and p-value hygiene
- A/A validation test
- Interleaving experiments (ranking and search evaluation)
- Multi-armed bandits

## Statistical Integrity

- Sample Ratio Mismatch / SRM
- Peeking and optional-stopping inflation
- Sequential testing
- Multiple-testing correction (Bonferroni, Benjamini–Hochberg)
- CUPED variance reduction (adjusts experiment metrics using pre-experiment covariates)
- Novelty and primacy effects
- Simpson's paradox
- Network interference and spillover (cluster randomization)

## Quasi-Experiments

- Geo-lift and switchback quasi-experiments
- Difference-in-differences / DiD causal estimation
- Holdout groups and long-term effect measurement

## Learning Loops

- Qualitative-plus-quantitative post-launch outcome reviews
- Structured customer feedback loops
