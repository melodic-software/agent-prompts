# Antigravity Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Local ablation skill:** Check whether an installed `ablate-agent-text` skill is available in the session and follow its sandbox, probe, and leak-audit procedures.
- **Replicate isolation (`run_workflow`, not `/swarm`):** Run replicates via `run_workflow` with `workspace="branch"` and sanitized project-shaped branch/role names (never meta words like `eval` or `candidate`) so each replicate executes in an isolated branch clone. Avoid `/swarm` for replicates within a repository because its shared public message board breaks blinding and causes cross-replicate leakage (multi-repository orchestration may still fan out per repository if each repository's replicates stay isolated via `run_workflow`).
- **Capability-tier separation:** Run replicates on the model tier that reads the text in daily use, because another tier can pass or fail different text. Use a separate stronger cross-tier judge running from a neutral working directory so Condition A root instructions are not auto-loaded into the judge's system prompt.
- **Rule-loading and MCP parity:** Antigravity auto-loads `AGENTS.md`, `.agents/rules/*.md`, and configured MCP servers. When Condition A tests scoped rules stored in another runtime's directory, mirror their body into `.agents/rules/` strictly inside Condition A's snapshot commit and record that parity mirror in the scorecard; when `mcp-servers` is in `SURFACES`, also inventory active MCP server tool schemas loaded into the session.
- **Transcript leak audit and cleanup:** Record each replicate branch clone path and child conversation ID at launch, then inspect only this run's replicate child `transcript.jsonl` logs to distinguish actual in-workspace `read_file` opens from passive system-prompt injection and `git show` leaks, normalize `workflow-self-*` paths before blinded grading, and remove temporary snapshot branches and `workflow-self-*` worktrees before closeout.
