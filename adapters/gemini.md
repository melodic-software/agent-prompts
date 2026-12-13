# Gemini Adapter

Optional session-start binding for `gemini` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, slash commands, loaded skills, installed extensions, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active skill, extension, hook, MCP server, or native tool directly without duplicating its steps; honor active approval and sandbox boundaries without evading inspection.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a headless or constrained session.

## Canonical Upstream Documentation

- Verify current Gemini CLI features, runtime modes, extensions, tools, and configuration directly from [Gemini CLI Documentation](https://geminicli.com/docs/) rather than relying on memorized behavior.
