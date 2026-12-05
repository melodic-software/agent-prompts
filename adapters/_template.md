# `<Harness Display Name>` Adapter

Optional session-start binding for `<slug>` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, or write-fence invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, slash commands, loaded skills, enabled plugins, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active skill, plugin, hook, MCP server, or native tool directly without duplicating its steps; honor active runtime invocation and permission boundaries.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a headless or constrained session.

## Canonical Upstream Documentation

- Verify current `<Harness Display Name>` features, runtime modes, permissions, tools, and configuration directly from `<OFFICIAL_DOCS_URL>` rather than relying on hardcoded command or tool lists.

## Attachment

- Attach `prompts/ROOT.md` and `adapters/<slug>.md` in your `<Harness Display Name>` instruction configuration, or set **Harness adapter** under `## Loading` in `ROOT.md`.
