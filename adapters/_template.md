# `<Harness Display Name>` Adapter

Optional session-start bindings for `<slug>` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Runtime Discovery Order

1. **Inspect active session capabilities first:** Check the tools, loaded skills or plugins, slash commands, hooks, and MCP servers actually declared in the current session; never assume an unlisted capability is enabled.
2. **Defer to matching active skills or native primitives:** When an active skill, plugin, MCP tool, or native mode covers the task, read and follow it directly instead of duplicating core workflow steps.
3. **Fall back to core pack when absent:** Load the matching core reference or workflow from `ROOT.md` whenever no active skill or native primitive covers the task, or when headless or restricted mode omits interactive tools.

## Harness-Specific Mechanics

- **Invocation boundaries:** Note which harness primitives are user-only shortcuts (recommend by name) versus agent-callable tools.
- **Permission and sandbox model:** Note harness-specific execution defaults and minimal-elevation rules beyond `ROOT.md`.
- **Interactive vs. constrained modes:** List concrete interactive versus headless or subagent differences that change fallback behavior.
- **Scoped instruction surfaces:** Name the harness's native always-loaded versus path- or task-scoped rule and skill surfaces so always-loaded files stay lean.

## Attachment

- Show the minimal 1–2 line snippet that attaches `ROOT.md` and `adapters/<slug>.md` in `<Harness Display Name>`, or sets **Harness adapter** under `## Pack Loading` in `ROOT.md`.
