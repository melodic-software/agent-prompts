# Antigravity Adapter

Optional session-start binding for `antigravity` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, slash commands, loaded skills, enabled plugins, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active skill, plugin, hook, MCP server, or native tool directly without duplicating its steps; recommend user-only slash commands by name when listed as available instead of invoking them as tools.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a headless or constrained session.

## Canonical Upstream Documentation

- Verify current Antigravity features, runtime modes, sandboxing, tools, and configuration directly from [Antigravity Documentation Index](https://antigravity.google/llms.txt) rather than relying on memorized behavior.

## Attachment

- Attach `prompts/ROOT.md` and `adapters/antigravity.md` in your Antigravity instruction configuration, or set **Harness adapter** under `## Loading` in `ROOT.md`.
