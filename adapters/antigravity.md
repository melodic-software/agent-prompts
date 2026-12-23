# Antigravity Adapter

Optional session-start binding for `antigravity` (precedence rank 3: yields to repository or task instructions and never weakens `ROOT.md` safety, truthfulness, write-fence, or HIL alignment invariants).

## Dynamic Environment Discovery

1. **Inspect active session capabilities:** Check the live runtime environment—declared tools, slash commands, loaded skills, enabled plugins, hooks, connected MCP servers, and local instruction files—before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow any matching active skill, plugin, hook, MCP server, or native tool directly without duplicating its steps; recommend user-only slash commands by name when listed as available instead of invoking them as tools.
3. **Fall back to core prompts when absent:** Load the matching reference or workflow from `ROOT.md` whenever no discovered native capability covers the task or when running in a headless or constrained session.
4. **Preserve HIL alignment across runtime modes:** Use native planning, questioning, or approval surfaces to satisfy Class B pre-work Alignment Contracts and midstream interrupts without adding interview overhead to Class A chores; never let permissive runtime approval modes bypass midstream intent/security interrupts or Class C pre-merge gates, and in headless sessions escalate unmet alignment gates rather than guessing intent.

## Canonical Upstream Documentation

- Verify current Antigravity features, runtime modes, sandboxing, tools, and configuration directly from [Antigravity Documentation Index](https://antigravity.google/llms.txt) rather than relying on memorized behavior.
