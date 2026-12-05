# Harness Adapters

Human catalog of optional, single-runtime adapter files for the universal prompt pack in `../prompts/`. Agents do not read this catalog at runtime; they load at most one matching `adapters/<slug>.md` alongside `prompts/ROOT.md`.

## Available Adapters

| Canonical `<slug>` | File | Target Harness | Highlights |
| :--- | :--- | :--- | :--- |
| `antigravity` | [antigravity.md](antigravity.md) | Antigravity | Dynamic discovery, `/plan`, `/grill-me`, `ask_question`, `/compact`, `/swarm`, `/schedule`, sandbox-first execution |
| `claude-code` | [claude-code.md](claude-code.md) | Claude Code | Dynamic discovery, `/plan`, `AskUserQuestion`, `/compact`, subagents, worktrees, `CLAUDE.md`, `.claude/rules/*.md`, hooks |

## How to Enable an Adapter

1. **Remote paste:** Under `## Pack Loading` in `prompts/ROOT.md`, set **Pack base** (`<PACK_BASE_URL>`) to the hosted `prompts/` URL and set **Harness adapter** (`<HARNESS_ADAPTER>`) to `<REPO_BASE_URL>/adapters/<slug>.md` (or leave it unset for pure portable mode).
2. **Local mount:** Attach `prompts/ROOT.md` plus the single matching `adapters/<slug>.md` in your harness's instruction surface, or copy `prompts/` alone without `adapters/` for pure portable mode.

## Dynamic Runtime Discovery Contract

Every adapter follows a three-step discovery order:

1. **Inspect active session capabilities first:** Check declared tools, loaded plugins or skills, available slash commands, hooks, and connected MCP servers before loading core workflows; never assume an unlisted capability is enabled.
2. **Defer to matching active skills or native primitives:** Follow active skill instructions or native tools directly when they cover the task instead of duplicating core workflow steps.
3. **Fall back to core `prompts/` when absent:** Load the matching reference or workflow from `prompts/ROOT.md` whenever no active skill or native primitive covers the task, or when headless mode omits interactive tools.

## Authoring a New Adapter

Copy [_template.md](_template.md) to `<slug>.md` using a lowercase hyphenated filename (for example, `my-harness.md`), then verify every contract rule before adding a catalog row above:

- **Harness mechanics only:** Follow the three-step dynamic discovery contract and include only non-discoverable harness mechanics; promote universal engineering rules to `prompts/references/` or `prompts/workflows/`.
- **Invariant safety:** Operate at precedence rank 3—yield to repository-local instructions and never weaken Tier 0 safety, truthfulness, or write-fence invariants.
- **Strict isolation:** Name only the target harness family (zero cross-vendor mentions), include zero `.md` links (`chains = 0`), and keep personal, organization, repository, operating-system, and host-path literals out of the file.
- **Lean size and prose:** Target 20–24 lines (strictly under 100 lines without a table of contents), state a core fallback for every primitive, and omit all-caps shouting markers.
- **Evidence before creation:** Add a new adapter only when active harness usage supplies verified bindings; avoid shipping empty stubs.
