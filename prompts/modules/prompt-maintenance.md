# Prompt Maintenance and Governance

Read before writing, editing, evaluating, or pruning agent instruction files, routing tables, or reusable prompt modules.

## Context Budgets and Progressive Disclosure

- **Guard the always-loaded root budget:** Keep the always-loaded root prompt at 70–120 lines (hard ceiling 150 lines; never exceed 200 lines). Every added root line dilutes adherence to existing rules and increases inference cost.
- **Route in one hop:** Link every on-demand module and workflow directly from the root `Read when` table. Avoid orphan files and avoid required spoke-to-spoke reading chains.
- **Put the matching trigger first:** Open every routing row with the observable condition the agent matches on ("Before reviewing a diff...") and state what the target file provides so both loading and skipping are informed.
- **Keep symptom triage inline:** Place error-recovery cues for unrecognized symptoms in the root file; place predictable-trigger procedures behind pointers.
- **Add a TOC for longer spokes:** Keep reference modules and workflows concise (under 100 lines when practical, strictly under 500 lines). If a spoke exceeds 100 lines, include a Markdown table of contents with at least three `](#` anchor links in its first 40 lines.
- **Separate steps from reference:** Keep contiguous step-by-step workflows separate from lookup policy modules so execution threads stay unbroken and reference files work standalone.

## Adherence-Focused Authoring

- **Run the sentence deletion test:** Cut any sentence an experienced model already follows by default, or any rule without observed-failure evidence.
- **Prompt the positive with its reason:** State the target behavior and its concise reason so the agent generalizes to edge cases. Keep a prohibition only when positive wording loses the constraint, and pair it with the positive alternative in the same sentence.
- **Use precise words, never shouting:** Replace vague qualifiers (`reasonably`, `where appropriate`, `large`) with explicit conditions or boundaries. Omit all-caps emphasis markers; use bold only for structural lead-in labels or first-use terms.
- **Keep one canonical owner per rule:** Avoid repeating the same directive across multiple files in slightly different words, which triggers silent conflict arbitration.
- **Keep universal packs strictly agnostic:** Omit personal names, organization names, private repo names, vendor or model names, and host paths; parameterize consumer-varying values at the top.

## Evaluation and Anti-Bloat Discipline

- **Triage eval failures before editing prompts:** Classify each failure into grader bug, judge rubric ambiguity, scaffold or environment fault, noise, or genuine instruction fault before changing prompt text.
- **Measure both capability and consistency:** Track whether a prompt succeeds at least once and whether it succeeds consistently across repeated trials, combining deterministic checks with rubric-graded reviews.
- **Apply a recurrence bar and lowest-tier placement:** Promote a lesson only after repeated evidence across sessions. Prefer deterministic enforcement (code design, linter, hook, test) over prompt prose, and place prose in an on-demand module before considering the root prompt.
- **Prune on model upgrades:** Periodically re-test older guardrails and delete rules that newer models follow natively or that overlap existing directives.
