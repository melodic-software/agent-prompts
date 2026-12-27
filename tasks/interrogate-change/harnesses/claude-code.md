# Claude Code Harness Overlay: Interrogate Change

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated parallel adversary worktrees:** Spawn `ADVERSARY_COUNT` parallel `Agent` subagents, each assigned its own isolated git worktree checked out explicitly at the resolved target commit (`git worktree add --detach <path> <target-sha>`, or `EnterWorktree` only when configured to branch from local `HEAD`), and verify `git rev-parse HEAD` matches `<target-sha>` for every adversary and verification worktree before applying scoped uncommitted changes so adversaries probe the exact target without colliding on files or build caches.
- **Uncommitted diff propagation:** Apply the scoped working-tree diff (staged, unstaged, and scoped untracked files) into each adversary worktree before starting probes so adversaries test the actual change rather than an earlier commit. Keep all repro scripts confined to each adversary's worktree.
- **Independent verification and cleanup:** Rerun every reported command directly in an isolated verification worktree populated with the same scoped uncommitted changes (staged, unstaged, and scoped untracked files) plus the finding's repro files (never trusting subagent summaries alone), merge shared root causes across all verified findings, and run `git worktree remove` plus branch cleanup for every temporary adversary checkout before closeout.
- **Untrusted PR boundary:** Never execute untrusted PR code in a session with privileged credentials or unrestricted tool permissions; require an isolated unprivileged sandbox or stop before execution and report runtime checks as `UNVERIFIED`.
