# Cursor Adapter

Optional session-start binding for `cursor` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, scoped project rules, loaded skills, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active rule, skill, hook, MCP server, or native tool directly without duplicating its steps; honor active workspace and approval boundaries without evading inspection.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a constrained session.

## Canonical Upstream Documentation

- Verify current Cursor (now Grok Build) features, rules, skills, tools, and configuration directly from [Grok Build Documentation](https://docs.grok.com/build) rather than relying on memorized behavior.
