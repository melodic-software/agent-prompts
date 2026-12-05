# Harness Adapters

Human catalog of optional, single-runtime adapter files for the universal prompt pack. Agents do not read this file at runtime; they load at most one matching `adapters/<slug>.md` directly from `ROOT.md` in one hop.

## Available Adapters

| Canonical `<slug>` | File | Target Harness | Highlights |
| :--- | :--- | :--- | :--- |
| `antigravity` | [antigravity.md](antigravity.md) | Antigravity | `/plan`, `/grill-me`, `ask_question`, `/compact`, `/swarm`, `/schedule`, sandbox-first execution |
| `claude-code` | [claude-code.md](claude-code.md) | Claude Code | `/plan`, `EnterPlanMode`, `AskUserQuestion`, `/compact`, worktrees, `CLAUDE.md`, `.claude/rules/*.md`, hooks, evals |

## How to Enable an Adapter

1. **Remote paste (`<PACK_BASE_URL>`):** Replace `<HARNESS_ADAPTER>` on line 8 of `ROOT.md` with `adapters/<slug>.md` (substituting a canonical `<slug>` such as `antigravity` or `claude-code`), or leave it unset for pure portable mode.
2. **Local mount:** Keep `prompts/adapters/` alongside `ROOT.md`; the agent loads the single matching `adapters/<slug>.md` file for its active runtime. Deleting `prompts/adapters/` is harmless when running in pure portable mode.

## Authoring a New Adapter

Copy [_template.md](_template.md) to `<slug>.md` using a lowercase hyphenated filename (for example, `my-harness.md`), then verify every contract rule before adding a catalog row above:

- **Bindings only:** Map generic core capabilities to native commands, tools, and modes; promote universal engineering rules to `modules/` or `workflows/` instead.
- **Invariant safety:** Operate at precedence rank 3—yield to repository-local instructions and never weaken Tier 0 safety, truthfulness, or write-fence invariants.
- **Strict isolation:** Name only the target harness family (zero cross-vendor mentions), include zero `.md` links (`chains = 0`), and keep personal, organization, repository, operating-system, and host-path literals out of the file.
- **Lean size and prose:** Target under 50 lines (under 100 lines without a table of contents; hard cap 500 lines), state a core fallback for every primitive, and omit all-caps shouting markers.
- **Evidence before creation:** Add a new adapter only when active harness usage supplies verified bindings; avoid shipping empty stubs.
