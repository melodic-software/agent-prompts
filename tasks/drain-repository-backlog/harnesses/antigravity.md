# Antigravity Harness Overlay: Drain Repository Backlog

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Requirements alignment (`interview-first`):** For any work item lacking a clearly expressed goal, intent, vision, or acceptance criteria, follow the `/grill-me` interview workflow (and `/plan` for non-trivial designs) before creating branches or writing code.
- **Safe isolation and parallelism:** Create isolated worktrees and feature branches per independent work item; delegate disjoint read-only research or bounded implementation tracks to subagents (`invoke_subagent`) while keeping cross-repo host git/PR writes in the parent session.
- **Peer ownership:** Check active local sessions via the local `conversations` skill (`ConversationService`) when available, plus git worktrees and remote PR/issue activity before claiming an item so parallel sessions never collide.
- **Long-running drains:** When a repository has a large multi-item backlog, recommend user-only `/goal` or `/teamwork` by name if sustained unattended or multi-agent execution fits.
