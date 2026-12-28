# Claude Code Harness Overlay: Hillclimb Metric

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated per-hypothesis worktrees (`Agent` + git worktrees):** When `prompt.md` calls for parallel workers, delegate independent hypotheses using scoped `Agent` workers in isolated git worktrees (`git worktree add --detach <path> <base-sha>`, `isolation: "worktree"`, or `EnterWorktree`), verifying `git rev-parse HEAD` matches the current accepted head SHA before applying a hypothesis so concurrent attempts never contend on working-tree state. Run frozen-harness measurements one at a time on a shared host, and serialize winning patches onto the optimization branch one commit at a time — re-measuring against each moved head and re-running `REGRESSION_GATE` before committing (reverting if a change no longer clears noise — or, for a net simplification, fails to hold `METRIC` within noise — or fails the gate).
- **Supervisor diff review:** When workers implement hypotheses, keep the supervising session focused on reading `decisions.tsv`, inspecting every worker diff in full, running the frozen harness (checking error and work-done counts) plus `REGRESSION_GATE`, and reverting any attempt that fails the keep bar (improvement past noise, or a net simplification holding `METRIC` within noise) or correctness checks.
- **Capability-tier sizing:** Pick worker reasoning effort to match the hypothesis — leaner effort for tightly bounded edits and higher reasoning depth for architectural pivots after a stall — without hardcoding static model identifiers.
- **Commit hygiene and cleanup:** Keep `decisions.tsv` gitignored outside the committed tree (free of secrets, credentials, PII, and absolute host paths), stage only changed files per accepted commit (`git add <files>`), and remove all temporary git worktrees and experiment branches (`git worktree remove`, `git branch -D`) before closeout.
