# AI, Agent Engineering, and Evals Vocabulary

Read when designing, building, or evaluating LLM or AI features, prompts, agent harnesses, tool interfaces, retrieval pipelines, or evaluation suites.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Evaluation Methodology and Error Analysis](#evaluation-methodology-and-error-analysis)
- [Grading Architecture and Judge Calibration](#grading-architecture-and-judge-calibration)
- [Agent Architecture, Tools, and Context Engineering](#agent-architecture-tools-and-context-engineering)
- [Retrieval, Grounding, and AI Reliability](#retrieval-grounding-and-ai-reliability)

## Evaluation Methodology and Error Analysis

- **Bottom-up error analysis:** Grounded-theory trace inspection starting from raw execution logs—open coding (free-form domain notes on first upstream failure), axial coding (clustering notes into a named failure taxonomy), and Pareto failure prioritization before authoring automated graders.
- **Datasets and eval lifecycle:** Golden evaluation datasets, stratified train/validation/holdout splits, benchmark contamination and data leakage, distribution shift, production-trace-to-eval flywheels, capability evals (hill-climbing on hard unsolved tasks) vs. regression evals (release gates on solved behavior), eval saturation (near-100% suites losing discriminative power).
- **Stochastic performance metrics:** `pass@k` (probability at least one of `k` independent attempts succeeds—measuring capability) vs. `pass^k` (probability all `k` consecutive trials succeed—measuring production consistency and reliability), multi-trial variance, confidence intervals, paired counterfactual and baseline-arm comparisons.

## Grading Architecture and Judge Calibration

- **Grader tiers and scope:** Three-tier grader hierarchy (deterministic code-based assertions first, calibrated model-based judges second, human domain-expert review third), binary pass/fail criteria over noisy multi-point Likert scales, reference-based vs. reference-free evaluation, pointwise vs. pairwise preference comparison, postcondition/outcome grading (preferred default so valid novel paths are not penalized) vs. trajectory/process grading (reserved for safety invariants and mandatory step ordering).
- **Model-judge biases and calibration:** Judge failure modes (position/order bias, verbosity bias, self-preference bias, sycophancy, rubric drift), alignment measurement against human-labeled validation sets (true positive rate, true negative rate, precision/recall, Cohen's kappa and Fleiss' kappa inter-rater reliability), decoupling judge prompts and rubrics from production system prompts.

## Agent Architecture, Tools, and Context Engineering

- **Agent-Computer Interface (ACI):** Narrow, cohesive tool contracts with unambiguous names and schemas, Poka-Yoke actionable tool error messages guiding self-recovery, token-efficient pagination, filtering, and truncation, idempotent and reversible tool actions, constrained decoding and schema-validated structured outputs.
- **Context engineering:** Context budget management, progressive disclosure of instructions and tools, context rot, lost-in-the-middle degradation, attention dilution, loss-aware compaction and summarization fidelity, KV-cache prefix stability (keeping static prefixes immutable before dynamic suffixes).
- **Orchestration and operational guardrails:** Deterministic workflows (prompt chaining, routing, parallelization, orchestrator-worker, evaluator-optimizer) vs. open-ended autonomous agent loops, explicit handoff contracts, bounded step, token, wall-clock, and cost budgets, loop and stall detection, human-in-the-loop approval gates for irreversible actions, execution sandboxing and least-privilege capability scoping.

## Retrieval, Grounding, and AI Reliability

- **Decoupled retrieval and grounding:** Separating retrieval quality (recall@k, precision@k, Mean Reciprocal Rank / MRR, Normalized Discounted Cumulative Gain / NDCG) from generation quality (groundedness / faithfulness to retrieved evidence, answer relevance, citation attribution accuracy), semantic chunking boundary integrity, hybrid lexical and dense vector retrieval, reciprocal rank fusion (RRF), cross-encoder reranking, query rewriting and decomposition.
- **Failure modes and adversarial safety:** Hallucination and confabulation, sycophancy, uncalibrated confidence, specification gaming and reward hacking, instruction-hierarchy conflicts (system vs. developer vs. user vs. untrusted tool data), direct and indirect prompt injection, untrusted-data framing, tool-argument injection, data exfiltration.
- **Serving and runtime resilience:** Calibrated abstention ("I don't know" over forced guessing), model routing and cascading (cheaper/faster tiers with escalation), fallback chains, Time to First Token (TTFT) vs. Time Per Output Token (TPOT) / inter-token latency, semantic caching with strict invalidation boundaries.
