# Agent Prompts

A vendor-agnostic, progressive-disclosure operating prompt pack for coding agents, with optional decoupled harness adapters.

## Quick Start

### 1. Paste Standalone (Offline / Zero Setup)

Copy [prompts/ROOT.md](prompts/ROOT.md) directly into any coding agent's system prompt, custom instructions, or conversation opener. Leave `<PACK_BASE_URL>` and `<HARNESS_ADAPTER>` unchanged to run the inline Tier 0 invariants, boundaries, precedence ladder, and symptom triage immediately.

### 2. Paste + Remote On-Demand Fetch

Copy [prompts/ROOT.md](prompts/ROOT.md) and substitute the two header parameters before pasting into any web-capable agent:

```markdown
- **Pack base:** `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- **Harness adapter (optional):** `adapters/<slug>.md`
```

Set `<slug>` to a canonical adapter from [prompts/adapters/README.md](prompts/adapters/README.md) (`antigravity` or `claude-code`), or leave `<HARNESS_ADAPTER>` unset for pure portable mode. When a task matches a trigger in the `Read when` table, the agent fetches `<PACK_BASE_URL>/<path>` in one hop.

### 3. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Repository-local rules take precedence over both the harness adapter and pack defaults while keeping safety and truthfulness invariants intact.

## Repository Layout

```text
agent-prompts/
├── README.md                              # Repository overview and quick start
├── AGENTS.md                              # Contributor instructions for this repository
├── LICENSE                                # MIT License
├── scripts/
│   └── check-prompts.sh                   # Progressive-disclosure, size, and isolation validator
├── .github/workflows/
│   └── pr-require-checks.yml              # CI pipeline (factory-checks, check-prompts, workflow audit)
└── prompts/                               # Single distributable pack
    ├── ROOT.md                            # Always-loaded Tier 0 root (82 lines)
    ├── README.md                          # Fork-portable pack guide (0 vendor/org references)
    ├── modules/                           # On-demand Tier 1 reference spokes (7 files)
    ├── workflows/                         # On-demand Tier 2 step-by-step workflows (4 files)
    └── adapters/                          # Optional decoupled single-harness bindings
        ├── README.md                      # Human catalog of canonical <slug> values
        ├── _template.md                   # Vendor-free starter skeleton
        ├── antigravity.md                 # Antigravity native command and tool bindings
        └── claude-code.md                 # Claude Code native command and tool bindings
```

## Optional Harness Adapters

Core files (`prompts/ROOT.md`, `prompts/README.md`, `prompts/modules/`, `prompts/workflows/`, and `prompts/adapters/_template.md`) stay strictly vendor-, tool-, and organization-agnostic. Runtime-specific command, tool, and mode bindings live exclusively in single-harness files under [prompts/adapters/](prompts/adapters/README.md) at precedence rank 3, with zero cross-vendor references and zero weakening of core invariants.

## Local Validation

Run the standalone validator from the repository root before opening a pull request:

```bash
bash scripts/check-prompts.sh
```

To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
