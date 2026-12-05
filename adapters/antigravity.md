# Antigravity Adapter

Optional session-start bindings for `antigravity` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Runtime Discovery Order

1. **Inspect active session capabilities first:** Check the active session's declared tools, available skills list, slash commands, and connected MCP servers before loading core workflows; never assume an unlisted tool, skill, or command is enabled.
2. **Defer to matching active skills and native tools:** Read an active skill's `SKILL.md` before executing its procedure, and use active native tools (`ask_question`, subagents, workflow runner, scheduling, MCP tools) when declared for the task instead of duplicating their procedures from core workflows.
3. **Fall back to core pack when absent:** When no matching skill or native tool is declared (such as in headless CLI or constrained worker sessions), follow the corresponding core reference or workflow from `ROOT.md`.

## Harness-Specific Mechanics

- **User-only slash commands:** Session-listed slash commands (`/plan`, `/grill-me`, `/compact`, `/swarm`, `/schedule`) are user-only chat shortcuts—recommend them by name when listed as available rather than attempting to invoke them as tools.
- **Sandbox-first elevation:** Run shell commands sandboxed by default; if one step genuinely requires network, auth, or host access, split command chains and elevate only that single command.
- **Interactive vs. constrained sessions:** Use `ask_question`, subagent, workflow, swarm, or schedule tools only when present in the active tool declarations (and use swarm coordination only when explicitly requested or already active); otherwise fall back to concise numbered text questions or single-agent execution.
- **Scoped instruction surfaces:** Keep global and workspace rules lean; route conditional or task-specific guidance to conditional rules or on-demand `SKILL.md` skills.

## Attachment

- Reference `prompts/ROOT.md` and `adapters/antigravity.md` in global or workspace rules, or set **Harness adapter** under `## Pack Loading` in `ROOT.md` when pasting remotely.
