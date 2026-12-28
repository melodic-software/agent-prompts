# Claude Code Harness Overlay: Drain Repository Backlog

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Requirements alignment (`interview-first`):** For any work item lacking a clearly expressed goal, intent, vision, or acceptance criteria, use `EnterPlanMode` and structured `AskUserQuestion` rounds to lock intent, scope, and acceptance criteria before writing code.
- **Native quality and VCS skills:** For a large new diff, run `/simplify` once before opening the pull request. Isolate edits with `EnterWorktree`, and use the commit and pull-request skills that the session lets you call for surgical staging, PR creation, CI monitoring, and merge after the merge gate in `prompt.md` passes (recommend user-only ones by name).
- **Peer ownership:** Check active branches, worktrees, and open PR activity before claiming an item so concurrent sessions never overlap.
