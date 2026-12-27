# Gemini Adapter

Optional session-start binding for `gemini` (precedence rank 3: yields to
repository or task instructions and never weakens `ROOT.md` safety,
truthfulness, write-fence, or HIL alignment invariants).

## Runtime Binding

- Inspect live session capabilities (tools, slash commands, skills, installed
  extensions, hooks, MCP servers, local instruction files) before loading core
  workflows; never assume unlisted capabilities are enabled, and fall back to
  `ROOT.md` when absent.
- Preserve Class A/B/C HIL alignment across runtime modes: never let permissive
  approval modes bypass midstream intent/security interrupts or Class C gates,
  and in headless sessions escalate unmet alignment gates rather than guessing.
- Honor active approval and sandbox boundaries without evading inspection.

## Canonical Upstream Documentation

- Verify current Gemini CLI features, runtime modes, extensions, tools, and
  configuration directly from
  [Gemini CLI Documentation](https://geminicli.com/docs/) rather than relying on
  memorized behavior.
