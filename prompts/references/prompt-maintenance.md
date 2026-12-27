# Prompt Maintenance and Governance

Read before writing, editing, evaluating, or pruning agent instruction files, routing tables, or reusable prompt references. Where the repository has a prompt validator, it mechanically owns byte budgets, 1-hop routing, TOC thresholds, all-caps bans, and portability leak limits; otherwise keep the root small, route in one hop, and keep files vendor-neutral.

## Contents

- [Structure and Placement](#structure-and-placement)
- [Adherence-Focused Authoring](#adherence-focused-authoring)
- [Evaluation and Anti-Bloat Discipline](#evaluation-and-anti-bloat-discipline)

## Structure and Placement

- **Put the observable trigger first:** Open every routing row with the concrete condition the agent matches on and state what the target file provides so both loading and skipping are informed.
- **Place symptom triage inline and separate steps from reference:** Keep error-recovery cues for unrecognized symptoms in the root file; place predictable-trigger procedures behind on-demand pointers. Keep contiguous step-by-step workflows separate from declarative lookup references so execution threads stay unbroken.
- **Keep one canonical owner per rule:** Avoid repeating the same directive across multiple files in slightly different words, which triggers drift and silent conflict arbitration.

## Adherence-Focused Authoring

- **Run the sentence deletion test:** Cut any sentence an experienced model already follows by default, any buzzword list lacking falsifiable criteria, or any rule without observed-failure evidence.
- **Use phase-gated, evidence-bound prompts over self-checklists:** Group standing rules by execution phase so only a small set of constraints is active at once (countering multi-constraint decay). Require observable artifacts or mechanical checks at phase transitions instead of upfront `[x]` self-inventory checklists that bloat context and invite rubber-stamping.
- **Omit verification rituals and scripted reasoning scaffolds:** Modern frontier models reason natively via built-in thinking. Omit instructions telling the agent to "double-check your work", repeat completed lookups, or narrate inside custom thinking tags; rely on deterministic final checks instead.
- **Give goals, rationale, and positive rules over fixed steps or toy examples:** State objective, rationale, *when* and *why* a rule applies, and observable completion criteria; avoid prescribing fixed step orders unless sequence matters. Phrase rules positively with their reason (keeping prohibitions only when positive wording loses the constraint, paired with the positive alternative). Express standing rules as first principles rather than pigeonholing examples; wrap genuinely necessary format examples in `<example>` / `<examples>` tags.
- **Use precise words and runtime effort controls, never boosters:** Replace vague qualifiers (`reasonably`, `where appropriate`, `large`) with explicit conditions or boundaries, and avoid emphatic prose boosters ("be extra careful"), using bold only for structural lead-ins or first-use terms. When outputs look shallow, raise the runtime reasoning-effort setting or clarify completion criteria before adding cautionary prose.

## Evaluation and Anti-Bloat Discipline

- **Triage eval failures before editing prompts:** Classify each failure into grader bug, judge rubric ambiguity, scaffold or environment fault, noise, or genuine instruction fault before changing prompt text.
- **Run clean ablation evals with observer-effect hygiene:** Keep candidate prompts organic and evaluator scaffolding (workspace/branch names, harness glue) free of meta/eval labels while leaving pre-existing repo files unchanged. Audit raw transcripts to distinguish real file opens from passive injection, run deterministic graders before cross-family blinded pairwise judges (swapping A/B order to cancel position bias and checking verbosity bias), report intention-to-treat totals alongside clean medians, and require a pre-registered gain with zero probe regressions before retaining larger prose.
- **Apply a recurrence bar and three-bucket triage:** Promote a lesson only after repeated evidence (`>= 2` distinct task families or one high-severity safety, data-loss, fabrication, or silent-conflict failure). During repo gardening, classify every agent-facing claim into three buckets: (1) *restates code or types* -> delete outright; (2) *mechanically enforceable* -> move into architecture, types, a lint whose error names the fix, or tests, prove the check fails on a real violation, and delete the replaced prose immediately (never deleting safety/runtime guardrails before real enforcing code passes); (3) *irreducible judgment call* -> keep concise in the lowest-frequency tier (spoke first, root only for universal invariants).
- **Prune on model upgrades and track cost beside score:** Periodically re-test older guardrails and delete rules newer models follow natively or that overlap existing directives. Compare accuracy and token/cost overhead before and after prompt edits, removing prose that adds cost without measurable quality gain.
