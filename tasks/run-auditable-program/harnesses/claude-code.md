# Claude Code Harness Overlay: Run Auditable Program

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Parallel seam isolation:** Run parallel Phase B/C seams using `Agent` subagents pinned to isolated git worktrees (`EnterWorktree` or dedicated `git worktree add` checkouts) so concurrent workers cannot clobber each other or race on `LOG_PATH`. Keep `LOG_PATH` appends serialized in the parent session after verifying worker artifacts, and remove all temporary worktrees and scratch branches before closeout.
- **Workspace-scoped raw transcript audit:** Record the active session ID and any spawned worker session IDs at launch. During Phase E, read only `~/.claude/projects/<workspace-slug>/<session>.jsonl` (and `<session>/subagents/`) for this run's stretches; never glob across unrelated project directories under `~/.claude/projects/`.
- **Cross-family or cross-tier attention review:** Redact temporary copies of `LOG_PATH` and this run's `.jsonl` transcripts per Phase E step 3 before sharing them for review (leave raw transcripts unmodified and delete the temporary copies after review). Delegate the Phase E trail audit to a fresh independent review session configured on a different model family from a provider already approved for the repository's data (or fall back to an independent same-provider distinct-tier session when no second approved provider is configured). Report the reviewer's actual runtime model identifier on the `reviewed by <model>` line of the **Attention** section.
- **Trail rendering and git hygiene:** Keep `LOG_PATH` (`decisions.tsv` or `.audit/<task-slug>.tsv`) untracked under `local-only` or routine `auto` runs, commit it when reviewer auditability requires it, and verify TSV formatting (`column -s$'\t' -t`) before handback.
