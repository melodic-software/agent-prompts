# Antigravity Harness Overlay: Run Auditable Program

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Parallel seam isolation (`run_workflow`):** Fan out independent Phase B/C workstreams via `run_workflow` with `workspace="branch"` so each concurrent worker executes in an isolated branch clone without colliding on shared files or `LOG_PATH`. Serialize appends to `LOG_PATH` in the orchestrating session after verifying each worker's artifacts, and remove temporary `workflow-self-*` worktrees and branches before closeout.
- **Workspace-scoped raw transcript audit:** Record this conversation's `transcript.jsonl` path and every child worker conversation's `transcript.jsonl` path at launch. During Phase E, audit only those recorded transcripts for this run's stretches; never scan unrelated conversations or other workspaces.
- **Cross-family or cross-tier attention review:** Redact temporary copies of `LOG_PATH` and this run's transcripts per Phase E step 3 before passing them to the Phase E reviewer (leave raw transcripts unmodified and delete the temporary copies after review). Run the review in a separate independent subagent or workflow step configured on a different model family from a provider already approved for the repository's data (or fall back to an independent same-provider distinct-tier reviewer when no second approved provider is configured). Print the reviewer's actual runtime model identifier verbatim on the `reviewed by <model>` line of the **Attention** section.
- **Trail rendering and git hygiene:** Keep local-only `LOG_PATH` files (`decisions.tsv` or `.audit/<task-slug>.tsv`) out of commits unless `COMMIT_TRAIL` resolves to committing the trail, and verify tab-separated alignment (`column -s$'\t' -t`) before handback.
