# Antigravity Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Antigravity alongside `prompt.txt`.

## Native Capabilities and Pitfalls

- **Local ablation skill:** Check whether an installed `ablate-agent-text` skill is available in the session and follow its sandbox, probe, and leak-audit procedures.
- **Replicate isolation (`run_workflow`, not `/swarm`):** Run replicates via `run_workflow` with `workspace="branch"` so each replicate executes in an isolated branch clone. Avoid `/swarm` for replicates because its shared public message board breaks blinding and causes cross-replicate leakage.
- **Capability-tier separation:** Use a fast capable solver tier for replicates and a separate stronger cross-tier judge running from a neutral working directory so Condition A root instructions are not auto-loaded into the judge's system prompt.
- **Rule-loading parity:** Antigravity auto-loads `AGENTS.md` and `.agents/rules/*.md`. When Condition A tests scoped rules stored in another runtime's directory, mirror their body into `.agents/rules/` strictly inside Condition A's snapshot commit and record that parity mirror in the scorecard.
- **Transcript leak audit and cleanup:** Inspect child `transcript.jsonl` logs to distinguish actual in-workspace `read_file` opens from passive system-prompt injection and `git show` leaks, normalize `workflow-self-*` paths before blinded grading, and remove temporary snapshot branches and `workflow-self-*` worktrees before closeout.
