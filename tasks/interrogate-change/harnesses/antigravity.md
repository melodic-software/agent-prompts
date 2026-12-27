# Antigravity Harness Overlay: Interrogate Change

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated parallel adversary worktrees (`run_workflow`, not `/swarm`):** Fan out `ADVERSARY_COUNT` independent adversaries via `run_workflow` with `workspace="branch"` so each adversary runs in its own isolated branch clone without sharing state. Avoid `/swarm` for the adversary fan-out because a shared public message board leaks hypotheses across adversaries and weakens independent discovery.
- **Target SHA pinning and uncommitted diff propagation:** Because `workspace="branch"` clones local `HEAD`, have every adversary clone and the verification clone check out the resolved target commit (`git checkout --detach <target-sha>`, fetching it first if missing) and confirm `git rev-parse HEAD` equals `<target-sha>` before applying any scoped uncommitted diff (staged, unstaged, and scoped untracked files from `TARGET_CHANGE`) or running probes so every clone tests the exact target state.
- **Independent verification and cleanup:** Rerun every reported repro command in a clean isolated verification clone populated with the same scoped uncommitted changes (staged, unstaged, and scoped untracked files) plus the finding's repro files (never trusting an adversary's self-reported stdout), keep repro artifacts out of the caller's checkout, and remove all temporary `workflow-self-*` worktrees and branches before closeout.
- **Untrusted PR boundary:** Before executing repros against an untrusted PR diff, verify the command runs without ambient credentials, tokens, or privileged session mounts; otherwise stop before execution and mark runtime verification `UNVERIFIED`.
