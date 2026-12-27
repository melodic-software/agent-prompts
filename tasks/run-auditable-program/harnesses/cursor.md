# Cursor Harness Overlay: Run Auditable Program

Single-runtime capability binding for Cursor alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Parallel seam isolation:** Execute parallel Phase B/C seams in isolated git worktrees or isolated background agent sessions so concurrent workers do not race on working-tree files or `LOG_PATH`. Serialize appends to `LOG_PATH` in the orchestrating session after verifying worker outputs, and remove all temporary worktrees before closeout.
- **Workspace-scoped raw transcript audit:** During Phase E, read only this run's transcripts under the active workspace's `agent-transcripts/` directory (using the path named in the active session context). Never glob across `~/.cursor/projects/*/` or inspect unrelated private chats.
- **Cross-vendor attention review:** Redact temporary copies of `LOG_PATH` and this run's transcripts per Phase E step 3 before passing them for review (leave raw transcripts unmodified and delete the temporary copies after review). Spawn a fresh independent subagent on another vendor's model only when that provider is already approved for the repository's data (otherwise fall back to an independent same-provider distinct-tier reviewer), with reasoning depth matched to the trail size, and lead the **Attention** section with the reviewer's actual runtime model identifier (`reviewed by <model>`).
- **Trail rendering and git hygiene:** Keep `LOG_PATH` (`decisions.tsv` or `.audit/<task-slug>.tsv`) untracked by default unless `COMMIT_TRAIL` calls for committing the trail alongside the PR, and verify clean TSV rendering (`column -s$'\t' -t`) before handback.
