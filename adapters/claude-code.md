# Claude Code Adapter

Optional session-start bindings for `claude-code` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Runtime Discovery Order

1. **Inspect active session capabilities first:** Check the tools, installed plugins, active skills, slash commands, hooks, and MCP servers actually loaded in the current session; never assume an unlisted plugin, skill, or tool is loaded or enabled.
2. **Defer to matching active skills and native primitives:** When an active skill, slash command, hook, or native mode or tool (`/plan`, `AskUserQuestion`, `/compact`, subagents, worktrees) covers the task, follow it directly instead of duplicating core workflow steps.
3. **Fall back to core pack when absent:** When no active skill or native primitive covers the task—or in non-interactive (`-p`) runs—follow the matching core reference or workflow from `ROOT.md`.

## Harness-Specific Mechanics

- **Interactive vs. headless (`-p`) modes:** Use interactive planning, `AskUserQuestion`, subagents, or worktree isolation only when available in the active session; in non-interactive (`-p`) or unattended runs, fall back to numbered text output and fail closed on unmade design choices.
- **Permission and deny floors:** Operate inside the active permission mode and keep configured deny rules intact without wrapping commands to alter what permission checks inspect.
- **Deterministic hooks and async tasks:** Prefer configured Claude Code hooks and background completion notifications over prose reminders or shell polling.
- **Scoped instruction surfaces:** Keep root `CLAUDE.md` lean and route path-scoped or task-specific guidance into `.claude/rules/*.md` or on-demand `SKILL.md` skills.

## Attachment

- Reference `prompts/ROOT.md` and `adapters/claude-code.md` in `CLAUDE.md` or `.claude/rules/*.md`, or set **Harness adapter** under `## Pack Loading` in `ROOT.md` when pasting remotely.
