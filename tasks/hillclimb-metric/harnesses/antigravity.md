# Antigravity Harness Overlay: Hillclimb Metric

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated per-hypothesis worktrees (`run_workflow`):** When exploring multiple independent hypotheses in parallel, fan implementation out via `run_workflow` with `workspace="branch"` and pin each clone explicitly to the current accepted head SHA (`git checkout --detach <base-sha>` and verify `git rev-parse HEAD`) before applying a hypothesis so branches do not collide on working-tree files or build caches. Run frozen-harness measurements one at a time on a shared host, and serialize accepted winners onto the optimization branch one commit at a time — re-measuring against each moved head and re-running `REGRESSION_GATE` before committing (reverting if a change no longer clears noise — or, for a net simplification, fails to hold `METRIC` within noise — or fails the gate).
- **Supervisor diff review:** When workers implement hypotheses, keep the supervising agent focused on `decisions.tsv`, frozen-harness measurements (checking error and work-done counts), `REGRESSION_GATE` verification, and full diff review of each worker branch before cherry-picking or discarding.
- **Capability-tier sizing:** Match worker reasoning depth to hypothesis scope — fast capable execution for narrow bounded edits and deeper reasoning for structural pivots after a plateau — without pinning static model identifiers.
- **Commit hygiene and cleanup:** Keep `decisions.tsv` gitignored outside the committed tree (free of secrets, credentials, PII, and absolute host paths), stage only the changed files per accepted commit (`git add <files>`), and delete temporary `workflow-self-*` branch clones and scratch branches before closeout.
