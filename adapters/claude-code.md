# Claude Code Adapter

Optional session-start binding for `claude-code` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, slash commands, loaded skills, enabled plugins, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active skill, plugin, hook, MCP server, or native mode directly without duplicating its steps; respect active permission and deny boundaries without wrapping commands to evade inspection.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a non-interactive or constrained session.

## Canonical Upstream Documentation

- Verify current Claude Code features, runtime modes, permissions, hooks, tools, and configuration directly from [Claude Code Documentation](https://code.claude.com/docs) rather than relying on memorized behavior.

## Attachment

- Attach `prompts/ROOT.md` and `adapters/claude-code.md` in your Claude Code instruction configuration, or set **Harness adapter** under `## Loading` in `ROOT.md`.
