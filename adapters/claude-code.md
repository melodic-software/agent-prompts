# Claude Code Adapter

Optional session-start binding for `claude-code` (precedence rank 3: yields to
repository or task instructions and never weakens `ROOT.md` safety,
truthfulness, write-fence, or HIL alignment invariants).

## Runtime Binding

- Inspect live session capabilities (tools, slash commands, skills, plugins,
  hooks, MCP servers, local instruction files) before loading core workflows;
  never assume unlisted capabilities are enabled, and fall back to `ROOT.md`
  when absent or non-interactive.
- Preserve Class A/B/C HIL alignment across runtime modes: never let permissive
  approval modes bypass midstream intent/security interrupts or Class C gates,
  and in headless sessions escalate unmet alignment gates rather than guessing.
- Respect active permission and deny boundaries without wrapping commands to
  evade inspection.

## Canonical Upstream Documentation

- Verify current Claude Code features, runtime modes, permissions, hooks,
  tools, and configuration directly from
  [Claude Code Documentation](https://code.claude.com/docs) rather than relying
  on memorized behavior.
