# Antigravity Harness Overlay: Rethink Project

Single-runtime capability binding for Antigravity alongside `prompt.md` (or `verbatim.md`).

## Native Capabilities and Pitfalls

- **Cross-thread transcript discovery:** When gathering past prompts and full transcripts for the project, use the local `conversations` skill (`ConversationService`) when available alongside repository docs, git history, and work-item logs—reading raw transcripts rather than summaries.
- **Fresh-context independent critique:** Use `invoke_subagent` or `run_workflow` (with isolated workspace and context) for unbiased cold-read evaluation or blind before/after comparisons so the fresh agent has zero author-context anchoring.
- **Planning and simplification workflows:** Pair the big-picture rethinking pass with `/plan` (or `/grill-me` for batched alignment questions) before executing destructive rewrites or broad deletions.
- **Live end-to-end verification:** Use native browser tooling (`/browser`) or CLI execution to exercise the real user flow from scratch across viewports and states rather than replaying mocked paths.
- **Finish line:** Stop once the seven briefing items are delivered, planned simplifications pass deterministic verification (or `MAX_ITERATIONS` / `TIME_BUDGET` reserve is reached), and open questions are listed.
