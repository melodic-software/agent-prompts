# Gemini Adapter

Optional session-start binding for `gemini` (precedence rank 3: yields to
repository or task instructions and never weakens `ROOT.md` safety,
truthfulness, write-fence, or HIL alignment invariants).

## Runtime Binding

- Follow the `ROOT.md` native-first rule and shared dynamic discovery contract:
  inspect live session capabilities (tools, slash commands, skills, installed
  extensions, hooks, MCP servers, local instruction files) before loading core
  workflows, fall back to `ROOT.md` when absent, and preserve Class A/B/C HIL
  alignment across runtime modes.
- Honor active approval and sandbox boundaries without evading inspection.

## Canonical Upstream Documentation

- Verify current Gemini CLI features, runtime modes, extensions, tools, and
  configuration directly from
  [Gemini CLI Documentation](https://geminicli.com/docs/) rather than relying on
  memorized behavior.
