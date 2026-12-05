# Agent Prompts

A vendor-agnostic operating prompt library for coding agents (`prompts/`), paired with optional decoupled harness adapters (`adapters/`).

## Quick Start

### 1. Paste Standalone (Offline / Zero Setup)

Copy [prompts/ROOT.md](prompts/ROOT.md) directly into any coding agent's system prompt, custom instructions, or conversation opener. Leave **Prompts base** and **Harness adapter** under `## Loading` unchanged to run the inline invariants, boundaries, precedence order, and symptom triage immediately.

### 2. Paste + Remote On-Demand Fetch

Copy [prompts/ROOT.md](prompts/ROOT.md) and substitute the two fields under `## Loading` before pasting into any web-capable agent:

```markdown
- **Prompts base:** `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- **Harness adapter (optional):** `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/adapters/<slug>.md`
```

Set `<slug>` to a canonical adapter from [adapters/README.md](adapters/README.md) (`antigravity` or `claude-code`), or leave **Harness adapter** unset for portable mode. When a task matches a trigger in `## Read When`, the agent fetches `<PROMPTS_BASE_URL>/<path>` on demand.

### 3. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Attach at most one matching file from [adapters/](adapters/README.md) in your harness configuration when you want runtime-specific environment discovery and upstream documentation links. Repository-local rules take precedence over both the harness adapter and library defaults while keeping safety and truthfulness invariants intact.

## Repository Layout

```text
agent-prompts/
├── README.md                              # Repository overview and quick start
├── AGENTS.md                              # Contributor instructions for this repository
├── LICENSE                                # MIT License
├── scripts/
│   └── check-prompts.sh                   # Structure, size, prose, and isolation validator
├── .github/workflows/
│   └── pr-require-checks.yml              # CI pipeline (factory-checks, check-prompts, workflow audit)
├── prompts/                               # 100% vendor-, org-, user-, and machine-free distributable library
│   ├── ROOT.md                            # Always-loaded root prompt (~68 lines)
│   ├── README.md                          # Fork-portable library guide
│   ├── references/                        # On-demand lookup guides (7 files)
│   └── workflows/                         # On-demand step-by-step procedures (4 files)
└── adapters/                              # Optional decoupled single-harness bindings (top-level sibling)
    ├── README.md                          # Human catalog of canonical <slug> values and discovery contract
    ├── _template.md                       # Vendor-free starter skeleton
    ├── antigravity.md                     # Antigravity dynamic discovery and official upstream docs
    └── claude-code.md                     # Claude Code dynamic discovery and official upstream docs
```

## Optional Harness Adapters

Every file under `prompts/` (`ROOT.md`, `README.md`, `references/`, and `workflows/`) is strictly vendor-, tool-, model-, organization-, user-, and host-agnostic. Optional single-harness bindings live outside `prompts/` under [adapters/](adapters/README.md) at precedence rank 3, using dynamic environment discovery plus canonical upstream documentation links with zero hardcoded command or tool lists, zero cross-vendor bleed, and zero weakening of core invariants.

## Local Validation

Run the standalone validator from the repository root before opening a pull request:

```bash
bash scripts/check-prompts.sh
```

The validator checks `prompts/` (override with `--prompts-dir <path>` or positional `<path>`) and auto-discovers the sibling `adapters/` directory (override with `--adapters-dir <path>`). To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
