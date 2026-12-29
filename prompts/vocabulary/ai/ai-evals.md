# AI Evals

## Error Analysis

- Bottom-up error analysis (raw execution trace inspection)
- Open coding (domain notes on first upstream failure)
- Axial coding (clustering notes into a failure taxonomy)
- Pareto failure prioritization before writing graders
- Eval failure triage (grader bug, rubric, scaffold, noise, model)

## Evaluation Datasets

- Ground truth vs. gold standard (what is really so vs. the best available stand-in, such as expert labels, which can be wrong; many mix the terms up, so say which you have)
- Golden evaluation datasets
- Deterministic sandbox reset fixtures
- Synthetic edge-case augmentation
- Catch trial (a test item with nothing to find, mixed in unannounced, that shows whether a reviewer or detector stays quiet or invents a fault)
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

- One-shot, two meanings (done in a single try with no retry or repair vs. a prompt that shows the model one worked example; say which)
- `pass@k` (chance that at least one of `k` independent attempts passes; measures capability)
- `pass^k` (chance that all `k` attempts pass; measures consistency)
- First-pass yield (share of results accepted as they came, with no retry or hand repair; a count of finished work alone hides that effort)
- Tool-use accuracy metrics (selection, arguments, ordering, side effects)
- Online implicit quality signals (accept, edit, revert rates)
- Multi-trial variance and bootstrap confidence intervals
- Paired counterfactual and baseline-arm comparisons
- Trace-level latency and token-cost profiling
- Cost-latency-quality Pareto frontier tracking

## Grading Architecture

- Three-tier grader hierarchy (code assertions, model judges, humans)
- Analytic vs. holistic rubric (each named criterion gets its own score, weighted if some matter more, vs. one overall grade, faster but hiding what failed)
- Binary pass/fail criteria over noisy Likert scales
- Anchored rating scale (each grade has a description and a sample of work at that level, so that judges, human or AI, apply the grades the same way)
- Reference-based vs. reference-free evaluation
- Norm-referenced vs. criterion-referenced grading (each piece ranked against the batch, as on a curve, so the best of a bad lot wins, vs. checked against a fixed standard)
- Pointwise vs. pairwise comparison / comparative judgment (scores one output alone vs. picks the better of two; pairs can show small differences that scores miss, but their number grows fast)
- Postcondition vs. trajectory grading (outcome vs. process)
- Baseline-vs.-candidate trajectory pairwise grading
- Causal-attribution defect matching (root cause and defect, not line alone)
- Reason-first judge grading with closest-miss explanation
- Fail-closed uncertain-match abstention

## Judge Calibration

- Judge biases (position, verbosity, self-preference, sycophancy)
- Contrast effect (work looks better right after something worse, and worse after something better, so compare each try with the target, not the last try)
- Rubric drift detection
- Judge calibration metrics (TPR, TNR, precision, recall)
- Inter-annotator agreement (Cohen's κ, Fleiss' κ, Krippendorff's α)
- Decoupling judge rubrics from production system prompts
