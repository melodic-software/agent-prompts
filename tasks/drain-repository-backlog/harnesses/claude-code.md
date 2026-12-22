# Claude Code Harness Overlay: Drain Repository Backlog

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Requirements alignment (`interview-first`):** For any work item lacking a clearly expressed goal, intent, vision, or acceptance criteria, use `EnterPlanMode` and structured `AskUserQuestion` rounds to lock intent, scope, and acceptance criteria before writing code.
- **Native quality and VCS skills:** Run `/simplify` (or installed code-tidying skills) on changed diffs before committing, isolate edits with `EnterWorktree`, and use installed or bundled commit and pull-request lifecycle skills for surgical staging, PR creation, CI monitoring, and merge after the merge gate in `prompt.md` passes.
- **Peer ownership:** Check active branches, worktrees, and open PR activity before claiming an item so concurrent sessions never overlap.
