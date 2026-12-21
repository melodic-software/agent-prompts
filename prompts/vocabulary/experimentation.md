# Experimentation

## Metric Architecture

- North Star metric
- Actionable input drivers vs. vanity metrics
- Overall Evaluation Criterion (OEC)
- Guardrail and counter-metrics
- Goodhart's Law
- Leading vs. lagging indicators
- Cohort retention
- Activation and conversion funnels
- Multi-touch attribution modeling

## Controlled Experimentation Design

- Hypothesis-driven A/B testing (falsifiable prediction, OEC, stopping rule)
- Randomization unit (user, session, cluster, geo)
- Statistical power and Minimum Detectable Effect (MDE)
- Confidence intervals and p-value hygiene
- A/A validation test
- Holdout groups and long-term effect measurement
- Multi-armed bandits

## Statistical Pitfalls and Integrity

- Sample Ratio Mismatch (SRM)
- Peeking and optional-stopping inflation
- Sequential testing
- Multiple-testing correction (Bonferroni, Benjamini–Hochberg)
- Variance reduction (CUPED)
- Novelty and primacy effects
- Simpson's paradox
- Network interference and spillover (cluster randomization, switchback tests)

## Rollout and Learning Loops

- Ramp schedules and kill-switch criteria
- Launch readiness checklists (observability, rollback, docs, support)
- Staged rollouts and early-adopter cohorts
- Qualitative-plus-quantitative post-launch outcome reviews
- Structured customer feedback loops
