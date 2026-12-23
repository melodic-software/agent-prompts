# Agent Prompts

A vendor-agnostic operating prompt library for coding agents (`prompts/`), paired with ready-to-paste human starter prompts (`starters/`), isolated source-attributed saved task prompts (`tasks/`), and human-facing operator playbooks (`guides/`).

## Quick Start

### 0. Prompt Composer Web App (Hosted on GitHub Pages)

Browse, filter, configure parameters, preview rendered or raw Markdown, manage local browser profiles and defaults, and copy prompts in one click across four top-level tabs (**`Prompts`**, **`Rules`**, **`Vocabulary`**, and **`Guides`**) at [melodic-software.github.io/agent-prompts](https://melodic-software.github.io/agent-prompts/) (built from `web/` with zero server state; custom profiles, local prompts, and custom vocabulary lists stay strictly in your browser). Downstream deployments may optionally expose a read-only opt-in organization profile (OFF by default) by setting repository Actions variables `OPT_IN_ORG_PROFILE_URL` (public `https://` raw Markdown URL) and optional `OPT_IN_ORG_PROFILE_NAME`.

### 1. Copy-Paste Starters (Recommended)

Browse [starters/README.md](starters/README.md) for clean `.md` starters you can copy with one click and submit directly to any AI session:

- **Universal anytime starters:** [starters/remote-fetch.md](starters/remote-fetch.md) (portable), [starters/remote-fetch-task.md](starters/remote-fetch-task.md) (composes `ROOT.md` + a saved task + optional per-task harness overlay), [starters/self-contained.md](starters/self-contained.md) (full inline `ROOT.md` + task boundary for offline or hybrid sessions), and [starters/standalone-universal.md](starters/standalone-universal.md) (zero-dependency, org- and harness-agnostic standalone prompt with `Overrides` + `Task` footer).
- **Focused workflow and reference starters:** Pre-routed remote-fetch openers for [requirements interviews](starters/requirements-interview.md), [architecture and design](starters/architecture-and-design.md), [debugging and recovery](starters/debug-and-recover.md), [adversarial review and audit](starters/review-and-audit.md), and [transcript mining and curation](starters/mine-and-curate-prompts.md).
- **Saved task prompts:** Browse [tasks/README.md](tasks/README.md) (sole catalog SSOT) for isolated, source-attributed task and audit prompts (`prompt.md` portable parameterized cores, optional `verbatim.md` originals, `## Quick Use` raw-URL handoff snippets, and optional `harnesses/<slug>.md` native capability overlays).
- **Human operator playbooks:** Browse [guides/README.md](guides/README.md) for practical human-facing playbooks (such as [guides/working-with-ai.md](guides/working-with-ai.md)) kept cleanly separated from agent-consumed `prompts/`.

Pin `main` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content. For system prompts or custom instructions, paste [prompts/ROOT.md](prompts/ROOT.md) directly without `---` or `## Task`.

### 2. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Repository-local rules take precedence over library defaults while keeping safety and truthfulness invariants intact.

## Repository Layout

```text
agent-prompts/
├── README.md                              # Repository overview and quick start
├── LICENSE                                # MIT License
├── .markdownlint-cli2.jsonc               # Narrow markdownlint overrides for prompt payloads and verbatim captures
├── lychee.toml                            # Narrow offline link exclusions for synced/verbatim files
├── scripts/
│   ├── check-prompts.sh                   # Structure, size, prose, starter-sync, merge-gate, and isolation validator
│   └── check-prompts.test.sh              # Hermetic positive/negative test suite for check-prompts.sh
├── .github/workflows/
│   ├── pr-require-checks.yml              # CI pipeline (run-checks, check-prompts, check-web, workflow audit)
│   └── release-deploy-pages.yml           # Builds web/ and publishes the static Composer to GitHub Pages
├── web/                                   # Static Prompt Composer app (Vite + React + strict TS, zero server state)
├── starters/                              # Human copy-paste starter prompts (.md, zero meta-headers)
│   ├── README.md                          # Human index table covering all starters
│   ├── remote-fetch.md                    # Compact portable remote-fetch starter
│   ├── remote-fetch-task.md               # Compact remote-fetch starter composing Rules + Task + Overlay
│   ├── self-contained.md                  # Full inline ROOT.md + task boundary (offline/hybrid)
│   ├── standalone-universal.md            # Zero-dependency org/harness-agnostic prompt with Overrides + Task
│   ├── requirements-interview.md          # Focused starter: requirements interview and read-only plan
│   ├── architecture-and-design.md         # Focused starter: architecture and design analysis
│   ├── debug-and-recover.md               # Focused starter: debugging and loop recovery
│   ├── review-and-audit.md                # Focused starter: adversarial review and closed-set audit
│   └── mine-and-curate-prompts.md         # Focused starter: transcript mining and prompt curation
├── prompts/                               # Agent-consumed library (100% vendor-, org-, user-, and host-free)
│   ├── ROOT.md                            # Always-loaded root prompt
│   ├── README.md                          # Fork-portable library guide
│   ├── references/                        # On-demand lookup guides
│   ├── vocabulary/                        # On-demand atomic domain vocabularies + README.md index, flows.md, and presets
│   └── workflows/                         # On-demand step-by-step procedures
├── guides/                                # Human-facing operator playbooks (non-agent prose)
│   ├── README.md                          # Guide catalog table
│   └── working-with-ai.md                 # Field-tested operator habits for working with AI agents
└── tasks/                                 # Saved task and audit prompts (vertical slices, source-attributed)
    ├── README.md                          # Sole catalog SSOT of all saved task slices
    └── <slug>/                            # Imperative <verb>-<noun> vertical slice
        ├── README.md                      # Quick Use raw URLs, attribution, parameters, notes, overlay index
        ├── prompt.md                      # Layer-1 portable parameterized core (optional on verbatim-only slices)
        ├── verbatim.md                    # Optional untouched third-party capture
        └── harnesses/<slug>.md            # Optional Layer-2 single-harness native capability overlay
```

## Local Validation

Run the standalone validator and its test suite from the repository root before opening a pull request:

```bash
bash scripts/check-prompts.sh
bash scripts/check-prompts.test.sh
```

The validator checks `prompts/` (override with `--prompts-dir <path>` or positional `<path>`) and auto-discovers the sibling `starters/` (override with `--starters-dir <path>`), and `tasks/` (override with `--tasks-dir <path>`) directories. To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
