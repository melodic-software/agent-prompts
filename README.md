# Agent Prompts

A vendor-agnostic, progressive-disclosure operating prompt pack for coding agents (`prompts/`), paired with optional decoupled harness adapters (`adapters/`).

## Quick Start

### 1. Paste Standalone (Offline / Zero Setup)

Copy [prompts/ROOT.md](prompts/ROOT.md) directly into any coding agent's system prompt, custom instructions, or conversation opener. Leave **Pack base** and **Harness adapter** under `## Pack Loading` unchanged to run the inline Tier 0 invariants, boundaries, precedence ladder, and symptom triage immediately.

### 2. Paste + Remote On-Demand Fetch

Copy [prompts/ROOT.md](prompts/ROOT.md) and substitute the two fields under `## Pack Loading` before pasting into any web-capable agent:

```markdown
- **Pack base:** `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- **Harness adapter (optional):** `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/adapters/<slug>.md`
```

Set `<slug>` to a canonical adapter from [adapters/README.md](adapters/README.md) (`antigravity` or `claude-code`), or leave **Harness adapter** unset for pure portable mode. When a task matches a trigger in the `Read when` table, the agent fetches `<PACK_BASE_URL>/<path>` in one hop.

### 3. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Attach at most one matching file from [adapters/](adapters/README.md) in your harness configuration when you want runtime-specific discovery and native primitive bindings. Repository-local rules take precedence over both the harness adapter and pack defaults while keeping safety and truthfulness invariants intact.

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
├── prompts/                               # 100% vendor-, org-, user-, and machine-free distributable pack
│   ├── ROOT.md                            # Always-loaded Tier 0 root (~72 lines)
│   ├── README.md                          # Fork-portable pack guide
│   ├── references/                        # On-demand Tier 1 lookup guides (7 files)
│   └── workflows/                         # On-demand Tier 2 step-by-step procedures (4 files)
└── adapters/                              # Optional decoupled single-harness bindings (top-level sibling)
    ├── README.md                          # Human catalog of canonical <slug> values and discovery contract
    ├── _template.md                       # Vendor-free starter skeleton
    ├── antigravity.md                     # Antigravity dynamic discovery and native mechanics
    └── claude-code.md                     # Claude Code dynamic discovery and native mechanics
```

## Optional Harness Adapters

Every file under `prompts/` (`ROOT.md`, `README.md`, `references/`, and `workflows/`) is strictly vendor-, tool-, model-, organization-, user-, and host-agnostic. Optional single-harness bindings live outside `prompts/` under [adapters/](adapters/README.md) at precedence rank 3, using a three-step dynamic runtime discovery contract (inspect active session capabilities -> defer to loaded skills or native primitives -> fall back to core `prompts/` when absent) with zero cross-vendor bleed and zero weakening of core invariants.

## Local Validation

Run the standalone validator from the repository root before opening a pull request:

```bash
bash scripts/check-prompts.sh
```

The validator checks `prompts/` and auto-discovers the sibling `adapters/` directory (override with `--adapters-dir <path>`). To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
