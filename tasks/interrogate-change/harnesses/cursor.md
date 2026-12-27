# Cursor Harness Overlay: Interrogate Change

Single-runtime capability binding for Cursor alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Isolated parallel adversary worktrees:** Launch `ADVERSARY_COUNT` independent adversaries in separate isolated git worktrees checked out explicitly at the resolved target commit (`git worktree add --detach <path> <target-sha>`) or isolated background agent sessions pinned to `<target-sha>`, and verify `git rev-parse HEAD` matches `<target-sha>` in every adversary and verification worktree before applying scoped uncommitted changes so each adversary tests the exact target without seeing other adversaries' repros or mutating the primary checkout.
- **Uncommitted diff propagation:** Copy any scoped uncommitted changes (staged, unstaged, and scoped untracked files) into each adversary's isolated worktree before probing, and keep all adversary repro scripts inside their respective worktrees.
- **Independent verification and cleanup:** Rerun each reported command yourself in a clean isolated worktree populated with the same scoped uncommitted changes (staged, unstaged, and scoped untracked files) plus the finding's repro files to confirm the printed output reproduces the failure and breaks stated intent, consolidate shared root causes across all adversaries, and remove every temporary worktree and scratch branch before closeout.
- **Untrusted PR boundary:** Never execute untrusted PR code in a workspace or background runner that has access to privileged credentials or publishing tokens; isolate execution without secrets or halt runtime verification and report `UNVERIFIED`.
