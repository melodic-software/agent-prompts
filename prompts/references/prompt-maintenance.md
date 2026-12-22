# Prompt Maintenance and Governance

Read before writing, editing, evaluating, or pruning agent instruction files, routing tables, or reusable prompt references.

## Structure and Context Budgets

- **Guard the root context budget:** Keep always-loaded root instructions around 60–120 lines so added lines do not dilute adherence.
- **Route in one hop:** Link every on-demand reference and workflow directly from the root `Read When` table with zero orphan files and zero required spoke-to-spoke reading chains.
- **Put the matching trigger first:** Open every routing row with the observable condition the agent matches on and state what the target file provides so both loading and skipping are informed.
- **Keep symptom triage inline:** Place error-recovery cues for unrecognized symptoms in the root file; place predictable-trigger procedures behind pointers.
- **Keep spokes concise with a TOC when long:** Keep on-demand references and workflows concise, and add a top-level Markdown table of contents whenever a file exceeds ~100 lines.
- **Separate steps from reference:** Keep contiguous step-by-step workflows separate from declarative lookup references so execution threads stay unbroken and references work standalone.

## Adherence-Focused Authoring

- **Run the sentence deletion test:** Cut any sentence an experienced model already follows by default, or any rule without observed-failure evidence.
- **Prefer phase-gated, evidence-bound prompts over upfront self-checklists:** Group standing rules by execution phase so only a small set of constraints is active at once (countering exponential multi-constraint decay), and require concrete artifacts or mechanical verification at phase transitions rather than upfront `[x]` self-inventory checklists that bloat context and invite rubber-stamping.
- **Omit verification rituals and scripted reasoning scaffolds:** Modern frontier models check their own work and reason natively via built-in interleaved thinking. Avoid instructions telling the agent to "double-check your work", repeat completed lookups, narrate reasoning inside custom thinking or brainstorming tags, or invoke dedicated think tools—these inflate cost and can degrade or block responses without improving accuracy; rely on deterministic final checks against completion criteria instead.
- **Give goals, rationale, and when/why rules apply rather than fixed steps:** State the objective, the reason behind it, and observable completion criteria; avoid prescribing fixed step orders unless sequence or completeness genuinely matters. For every retained rule, state *when* it applies and *why* so the agent adapts to local context (for example, matching surrounding codebase comment density and idiom rather than obeying a blanket pre-decided prohibition).
- **Prompt the positive with its reason:** State the target behavior and its concise reason so the agent generalizes to edge cases; keep a prohibition only when positive wording loses the constraint, paired with the positive alternative in the same sentence.
- **State first principles, avoid pigeonholing examples:** Express standing instructions as core principles, invariants, and decision boundaries rather than branded or toy examples that narrow the agent's solution space; include a concrete example only when syntax or format is genuinely ambiguous or repeatedly misapplied. When you include examples, mirror the real use case, vary them enough to cover edge cases, and wrap them in `<example>` tags (several in `<examples>`) so they read as examples rather than instructions.
- **Use precise words and runtime effort controls, never boosters:** Replace vague qualifiers (`reasonably`, `where appropriate`, `large`) with explicit conditions or boundaries; omit all-caps emphasis markers and uncalibrated prose admonitions ("be extra careful") that act as noisy effort proxies, using bold only for structural lead-in labels or first-use terms. When outputs look shallow, raise the runtime's reasoning-effort setting or clarify completion criteria before adding cautionary prose.
- **Keep one canonical owner per rule:** Avoid repeating the same directive across multiple files in slightly different words, which triggers drift and silent conflict arbitration.
- **Keep portable prompt libraries strictly agnostic:** Omit personal names, organization names, private repository names, vendor or model names, operating-system quirks, and host paths; parameterize consumer-varying values at the top.

## Evaluation and Anti-Bloat Discipline

- **Triage eval failures before editing prompts:** Classify each failure into grader bug, judge rubric ambiguity, scaffold or environment fault, noise, or genuine instruction fault before changing prompt text.
- **Measure outcomes, execution traces, and consistency:** Empirically eval the small sliver of judgment rules and skills to prove they improve outcomes—evaluating both end-to-end task outcomes and behavioral execution traces (tool-call sequence, asking clarifying questions on ambiguity, running checks before claiming done) across repeated trials whenever prompts, tools, skills, or models change—auditing transcripts to verify which instruction files were actually opened vs. passively injected and requiring a pre-registered improvement threshold to retain larger prose sets. Lock recurring blind spots into deterministic checks, regression tests, or reusable skills rather than merely patching prose.
- **Apply a recurrence bar and lowest-tier placement:** Promote a lesson only after repeated evidence across distinct task families or one high-severity failure (safety, data loss, fabrication, or silent conflict), placing it in the lowest-frequency tier (deterministic check outside prose first, then an on-demand reference or workflow, and the root prompt only for universal invariants).
- **Prune on model upgrades and measure cost alongside score:** Periodically re-test older guardrails and delete rules that newer models follow natively or that overlap existing directives. Compare both task accuracy and token/cost overhead before and after prompt edits so instructions that raise cost without measurable quality gain are removed.
