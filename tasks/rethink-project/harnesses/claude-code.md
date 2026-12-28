# Claude Code Harness Overlay: Rethink Project

Single-runtime capability binding for Claude Code alongside `prompt.md` (or `verbatim.md`).

## Native Capabilities and Pitfalls

- **Cross-thread transcript discovery:** Inspect repository docs, git history, work-item logs, and accessible session transcripts (or installed session-recall skills when available) to reconstruct full raw user intent with strong recency bias rather than relying on summaries.
- **Fresh-context independent critique:** Spawn a clean subagent with zero prior discussion context for cold-read doc/UI checks and blind before/after comparisons.
- **Batched questions and planning:** Under `diagnose-then-apply`, use `EnterPlanMode` and structured `AskUserQuestion` batches to surface the ranked questions and simplification plan before broad rewrites or deletions, and run `/simplify` after restructuring code.
- **Isolated rewrite safety:** Execute major refactors or deletions inside `EnterWorktree` (or an isolated branch) with characterization tests pinning expected behavior before rewriting.
- **Finish line:** With `prompt.md`, stop at its stop rule for the active `OUTPUT_MODE`. With `verbatim.md`, stop once the seven briefing items are delivered, planned simplifications pass deterministic verification, and open questions are listed.
