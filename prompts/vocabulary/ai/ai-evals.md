# AI Evals

## Error Analysis

- Bottom-up error analysis (raw execution trace inspection)
- Open coding (domain notes on first upstream failure)
- Axial coding (clustering notes into a failure taxonomy)
- Pareto failure prioritization before writing graders
- Eval failure triage (grader bug, rubric, scaffold, noise, model)

## Evaluation Datasets

- Golden evaluation datasets
- Deterministic sandbox reset fixtures
- Synthetic edge-case augmentation
- Stratified train, validation, and holdout splits
- Benchmark contamination and data leakage prevention
- Production-trace-to-golden-eval flywheels
- Cross-session recurrence mining (promoting recurring corrections across sessions)

## Evaluation Lifecycle

- Distribution shift detection
- Capability evals vs. regression evals
- Eval saturation (loss of discriminative power)
- Adversarial and out-of-distribution stress slices
- Subgroup and slice-level evaluation disaggregation
- Sanity bounds (perfect passes, garbage fails, totals sum)

## Stochastic Metrics

- `pass@k` (chance that at least one of `k` independent attempts passes; measures capability)
- `pass^k` (chance that all `k` attempts pass; measures consistency)
- Tool-use accuracy metrics (selection, arguments, ordering, side effects)
- Online implicit quality signals (accept, edit, revert rates)
- Multi-trial variance and bootstrap confidence intervals
- Paired counterfactual and baseline-arm comparisons
- Trace-level latency and token-cost profiling
- Cost-latency-quality Pareto frontier tracking

## Grading Architecture

- Three-tier grader hierarchy (code assertions, model judges, humans)
- Binary pass/fail criteria over noisy Likert scales
- Reference-based vs. reference-free evaluation
- Pointwise vs. pairwise preference comparison
- Postcondition vs. trajectory grading (outcome vs. process)
- Baseline-vs.-candidate trajectory pairwise grading
- Causal-attribution defect matching (root cause and defect, not line alone)
- Reason-first judge grading with closest-miss explanation
- Fail-closed uncertain-match abstention

## Judge Calibration

- Judge biases (position, verbosity, self-preference, sycophancy)
- Rubric drift detection
- Judge calibration metrics (TPR, TNR, precision, recall)
- Inter-annotator agreement (Cohen's κ, Fleiss' κ, Krippendorff's α)
- Decoupling judge rubrics from production system prompts
