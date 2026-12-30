# Harness Adapters

Human catalog of optional, single-runtime adapter files for the operating
prompts in `../prompts/`. Agents do not read this catalog at runtime; they load
at most one matching `adapters/<slug>.md` alongside `prompts/ROOT.md`.

## Available Adapters

| Slug | File | Runtime | Upstream Docs |
| :--- | :--- | :--- | :--- |
| `antigravity` | [antigravity.md](antigravity.md) | Antigravity | [antigravity.google/llms.txt](https://antigravity.google/llms.txt) |
| `claude-code` | [claude-code.md](claude-code.md) | Claude Code | [code.claude.com/docs](https://code.claude.com/docs) |
| `codex` | [codex.md](codex.md) | Codex | [learn.chatgpt.com/docs/codex/cli](https://learn.chatgpt.com/docs/codex/cli) |
| `cursor` | [cursor.md](cursor.md) | Cursor | [docs.grok.com/build](https://docs.grok.com/build) |
| `gemini` | [gemini.md](gemini.md) | Gemini CLI | [geminicli.com/docs](https://geminicli.com/docs/) |

## Enabling an Adapter

1. **Remote paste:** Include the raw adapter URL in the compact remote-fetch
   opener, or on the **Base/Adapter** line under `## Loading` in
   `prompts/ROOT.md` set `<PROMPTS_BASE_URL>` to the hosted `prompts/` URL and
   `<HARNESS_ADAPTER>` to the raw adapter URL (for example,
   `https://<raw-host>/<owner>/<repo>/<ref>/adapters/<slug>.md`; leave unset
   for portable mode).
2. **Local mount:** Attach `prompts/ROOT.md` plus the matching
   `adapters/<slug>.md` in your runtime's instruction configuration, or copy
   `prompts/` alone without `adapters/` for portable mode.

## Authoring a New Adapter

Copy [_template.md](_template.md) to `<slug>.md`, target 15–26 lines using evergreen dynamic discovery (no hardcoded command, tool, skill, or plugin lists), add a row to `## Available Adapters`, and run `scripts/check-prompts.sh`.
