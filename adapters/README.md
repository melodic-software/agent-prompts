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
   opener, or under `## Loading` in `prompts/ROOT.md` set **Prompts base**
   (`<PROMPTS_BASE_URL>`) to the hosted `prompts/` URL and **Harness adapter**
   (`<HARNESS_ADAPTER>`) to the raw adapter URL (for example,
   `https://<raw-host>/<owner>/<repo>/<ref>/adapters/<slug>.md`; leave unset
   for portable mode).
2. **Local mount:** Attach `prompts/ROOT.md` plus the matching
   `adapters/<slug>.md` in your runtime's instruction configuration, or copy
   `prompts/` alone without `adapters/` for portable mode.

## Dynamic Discovery Contract

1. **Inspect active session capabilities:** Check live tools, slash commands,
   loaded skills, enabled plugins, hooks, MCP servers, and local instruction
   files; never assume an unlisted capability is enabled.
2. **Defer to discovered native capabilities:** Follow matching active skills,
   plugins, or native tools directly without duplicating core workflows.
3. **Fall back to core prompts when absent:** Load the matching reference or
   workflow from `prompts/ROOT.md` when no native capability applies or when
   running headlessly.
4. **Preserve HIL alignment across runtime modes:** Use native planning,
   questioning, or approval surfaces to satisfy Class B pre-work Alignment
   Contracts and midstream interrupts without adding interview overhead to
   Class A chores; never let permissive runtime approval modes bypass midstream
   intent/security interrupts or Class C pre-merge gates, and in headless
   sessions escalate unmet alignment gates rather than guessing intent.

## Authoring a New Adapter

Copy [_template.md](_template.md) to `<slug>.md` (lowercase hyphenated
filename) and verify every contract rule before adding a row above:

- **Evergreen discovery only:** Use dynamic environment discovery and link only
  verified official upstream docs; omit hardcoded slash commands, tool names,
  skill names, and plugin lists that drift across releases.
- **Invariant safety:** Operate at precedence rank 3—yield to repository-local
  instructions and never weaken `ROOT.md` safety, truthfulness, write-fence, or
  HIL alignment invariants.
- **Strict isolation:** Name only the target harness family (zero cross-vendor
  mentions), include zero `.md` links (`chains = 0`), and exclude personal,
  organization, repository, operating-system, and host-path literals.
- **Lean size and prose:** Target 15–26 lines (validator notice above 100
  lines; strictly under 100 lines without a table of contents) and omit
  all-caps emphasis markers.
