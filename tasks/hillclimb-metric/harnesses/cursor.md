# Cursor Harness Overlay: Hillclimb Metric

Single-runtime capability binding for Cursor alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated per-hypothesis worktrees and background agents:** When running independent hypotheses in parallel, use isolated git worktrees (`git worktree add --detach <path> <base-sha>`) or isolated background agents explicitly pinned to the current accepted head SHA (`git checkout --detach <base-sha>` and verify `git rev-parse HEAD`) before applying edits so working-tree files and local caches stay separated. Run frozen-harness measurements one at a time on a shared host, and serialize winners onto the optimization branch one commit at a time — re-measuring against each moved head and re-running `REGRESSION_GATE` before committing (reverting if a change no longer clears noise — or, for a net simplification, fails to hold `METRIC` within noise — or fails the gate).
- **Supervisor diff review:** Review each background agent's diff in the supervising session, verify the frozen-harness median (including error and work-done counts) and `REGRESSION_GATE`, and fully revert any change that fails the keep bar (improvement past noise, or a net simplification holding `METRIC` within noise) or fails `REGRESSION_GATE`.
- **Capability-tier sizing:** Scale reasoning effort to the hypothesis — fast capable execution for focused changes and higher reasoning depth for structural rethinks after a plateau — without hardcoding static model identifiers.
- **Commit hygiene and cleanup:** Keep `decisions.tsv` gitignored outside the committed tree (free of secrets, credentials, PII, and absolute host paths), stage only the files changed by each accepted fix (`git add <files>`), and remove all temporary worktrees and experiment branches (`git worktree remove`, `git branch -D`) before closeout.
