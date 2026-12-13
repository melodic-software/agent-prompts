# Agent Prompts

A vendor-agnostic operating prompt library for coding agents (`prompts/`), paired with optional decoupled harness adapters (`adapters/`), ready-to-paste human starter prompts (`starters/`), and isolated, source-attributed saved task prompts (`tasks/`).

## Quick Start

### 1. Copy-Paste Starters (Recommended)

Browse [starters/README.md](starters/README.md) for plain `.txt` starters you can copy with one click and submit directly to any AI session:

- **Universal anytime starters:** [starters/remote-fetch.txt](starters/remote-fetch.txt) (portable), [starters/remote-fetch-with-adapter.txt](starters/remote-fetch-with-adapter.txt) (with a canonical `<slug>` from [adapters/README.md](adapters/README.md)), [starters/self-contained.txt](starters/self-contained.txt) (full inline `ROOT.md` + task boundary for offline or hybrid sessions), and [starters/standalone-universal.txt](starters/standalone-universal.txt) (zero-dependency, org- and harness-agnostic standalone prompt with `Overrides` + `Task` footer).
- **Focused workflow and reference starters:** Pre-routed remote-fetch openers for [requirements interviews](starters/requirements-interview.txt), [architecture and design](starters/architecture-and-design.txt), [debugging and recovery](starters/debug-and-recover.txt), [adversarial review and audit](starters/review-and-audit.txt), and [transcript mining and curation](starters/mine-and-curate-prompts.txt).
- **Saved task prompts:** Browse [tasks/README.md](tasks/README.md) for isolated, source-attributed task and audit prompts (`prompt.txt` portable parameterized cores, optional `verbatim.txt` originals, and optional `harnesses/<slug>.md` native capability overlays).

Pin `main` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content. For system prompts or custom instructions, paste [prompts/ROOT.md](prompts/ROOT.md) directly without `---` or `## Task`.

### 2. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Attach at most one matching file from [adapters/](adapters/README.md) in your harness configuration when you want runtime-specific environment discovery and upstream documentation links. Repository-local rules take precedence over both the harness adapter and library defaults while keeping safety and truthfulness invariants intact.

## Repository Layout

```text
agent-prompts/
├── README.md                              # Repository overview and quick start
├── AGENTS.md                              # Contributor instructions for this repository
├── LICENSE                                # MIT License
├── scripts/
│   └── check-prompts.sh                   # Structure, size, prose, starter-sync, and isolation validator
├── .github/workflows/
│   └── pr-require-checks.yml              # CI pipeline (factory-checks, check-prompts, workflow audit)
├── starters/                              # Human copy-paste starter prompts (plain .txt, zero meta-headers)
│   ├── README.md                          # Human index table covering all starters
│   ├── remote-fetch.txt                   # Compact portable remote-fetch starter
│   ├── remote-fetch-with-adapter.txt      # Compact remote-fetch starter with optional adapter line
│   ├── self-contained.txt                 # Full inline ROOT.md + task boundary (offline/hybrid)
│   ├── standalone-universal.txt           # Zero-dependency org/harness-agnostic prompt with Overrides + Task
│   ├── requirements-interview.txt         # Focused starter: requirements interview and read-only plan
│   ├── architecture-and-design.txt        # Focused starter: architecture and design analysis
│   ├── debug-and-recover.txt              # Focused starter: debugging and loop recovery
│   ├── review-and-audit.txt               # Focused starter: adversarial review and closed-set audit
│   └── mine-and-curate-prompts.txt        # Focused starter: transcript mining and prompt curation
├── prompts/                               # Agent-consumed library (100% vendor-, org-, user-, and host-free)
│   ├── ROOT.md                            # Always-loaded root prompt
│   ├── README.md                          # Fork-portable library guide
│   ├── references/                        # On-demand lookup guides
│   └── workflows/                         # On-demand step-by-step procedures
├── adapters/                              # Optional single-runtime discovery bindings (top-level sibling)
│   ├── README.md                          # Human catalog of canonical <slug> values and discovery contract
│   ├── _template.md                       # Vendor-free starter skeleton
│   ├── antigravity.md                     # Antigravity dynamic discovery and official upstream docs
│   └── claude-code.md                     # Claude Code dynamic discovery and official upstream docs
└── tasks/                                 # Saved task and audit prompts (vertical slices, source-attributed)
    ├── README.md                          # Master catalog of saved task slices
    ├── ablate-agent-text/                 # Blinded agent-text ablation audit (prompt.txt + verbatim.txt + harnesses/)
    └── drain-repository-backlog/          # Configurable PR & work-item drain (prompt.txt + harnesses/)
```

## Optional Harness Adapters

Every file under `prompts/` (`ROOT.md`, `README.md`, `references/`, and `workflows/`) is strictly vendor-, tool-, model-, organization-, user-, and host-agnostic. Optional single-harness bindings live outside `prompts/` under [adapters/](adapters/README.md) at precedence rank 3, using dynamic environment discovery plus canonical upstream documentation links with zero hardcoded command or tool lists, zero cross-vendor bleed, and zero weakening of core invariants.

## Local Validation

Run the standalone validator from the repository root before opening a pull request:

```bash
bash scripts/check-prompts.sh
```

The validator checks `prompts/` (override with `--prompts-dir <path>` or positional `<path>`) and auto-discovers the sibling `adapters/` (override with `--adapters-dir <path>`), `starters/` (override with `--starters-dir <path>`), and `tasks/` (override with `--tasks-dir <path>`) directories. To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
