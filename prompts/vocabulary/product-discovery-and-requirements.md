# Product Discovery and Requirements Vocabulary

Read when framing product problems, running discovery or requirements interviews, scoping initiatives, writing specifications or acceptance criteria, defining product metrics, or designing product experiments.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Problem Framing and Discovery](#problem-framing-and-discovery)
- [Risk, Prioritization, and Scoping](#risk-prioritization-and-scoping)
- [Requirements, Specifications, and Acceptance](#requirements-specifications-and-acceptance)
- [Metrics, Experimentation, and Learning Loops](#metrics-experimentation-and-learning-loops)

## Problem Framing and Discovery

- **Problem space vs. solution space:** Separating underlying user pain, unmet needs, and desired outcomes from premature feature prescriptions, outcome over output (measuring behavior change and value delivered rather than shipped artifacts), dual-track discovery and delivery (continuous validation running alongside incremental engineering).
- **Structured discovery models:** Jobs-to-be-Done (JTBD: functional, emotional, and social jobs plus switching forces—push of current pain, pull of new solution, anxiety of change, habit of present behavior), Opportunity Solution Trees (linking desired outcome to opportunities, candidate solutions, and assumption tests), Impact Mapping (Goal -> Actors -> Impacts -> Deliverables), user journey and service-blueprint mapping.

## Risk, Prioritization, and Scoping

- **Four product risks and assumption testing:** Value risk (will users choose and pay for it), usability risk (can users figure it out), feasibility risk (can engineering build it within constraints), and viability risk (does it work for business, legal, and operational constraints); riskiest-assumption testing (cheap prototypes, concierge tests, Wizard-of-Oz, painted-door / fake-door demand tests) before heavy implementation.
- **Prioritization and scope shaping:** Fixed time / variable scope and appetite timeboxing, scope hammering (cutting non-essential polish and edge features to protect the core value slice), explicit no-gos and rabbit-hole de-risking, thin vertical slices and walking skeletons, Cost of Delay and opportunity cost, Kano model (basic expectations vs. performance drivers vs. delighters), RICE / ICE scoring and MoSCoW triage, reversible two-way doors vs. irreversible one-way doors.

## Requirements, Specifications, and Acceptance

- **Testable requirement expression:** Specification by Example and Behavior-Driven Development (Given / When / Then acceptance criteria), functional requirements vs. assessable non-functional quality attributes (latency, reliability, security, accessibility, cost), explicit non-goals and out-of-scope boundaries, constraints vs. preferences vs. open assumptions, user-visible edge cases and failure-mode contracts.
- **Decision traceability:** Problem statement and success criteria locked before design, stakeholder alignment and RACI / DRI ownership clarity, explicit tradeoff records (which quality attribute yields when constraints collide), requirement churn isolation (freezing slice contracts while queuing newly discovered work).

## Metrics, Experimentation, and Learning Loops

- **Metric architecture:** North Star metric and actionable input drivers vs. vanity metrics, Overall Evaluation Criterion (OEC), guardrail and counter-metrics (pairing growth or speed metrics with quality, retention, error-rate, and support-load bounds), Goodhart's Law ("when a measure becomes a target, it ceases to be a good measure"), leading vs. lagging indicators, cohort retention and activation funnels.
- **Controlled experimentation rigor:** Hypothesis-driven A/B testing (falsifiable prediction, target segment, primary OEC, guardrails, stopping rule), statistical power and Minimum Detectable Effect (MDE), Sample Ratio Mismatch (SRM) integrity checks, peeking / optional-stopping inflation, multiple-testing correction, novelty and primacy effects, Simpson's paradox (aggregate reversal of segmented trends), network interference and spillover, ramp schedules and kill-switch criteria.
- **Release readiness and feedback loops:** Launch readiness checklists (observability, rollback, docs, support), staged rollouts and early-adopter cohorts, qualitative-plus-quantitative post-launch outcome reviews (comparing realized impact against original hypothesis), structured customer feedback loops feeding back into the opportunity backlog.
