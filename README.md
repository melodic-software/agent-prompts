# Agent Prompts

A vendor-agnostic operating prompt library for coding agents (`prompts/`), paired with optional decoupled harness adapters (`adapters/`), ready-to-paste human starter prompts (`starters/`), isolated source-attributed saved task prompts (`tasks/`), and human-facing operator playbooks (`guides/`).

## Quick Start

### 0. Prompt Composer Web App (Hosted on GitHub Pages)

Browse, filter, configure parameters, preview rendered or raw Markdown, manage local browser profiles and defaults, and copy prompts in one click across five top-level tabs (**`Prompts`**, **`Cards`**, **`Rules`**, **`Vocabulary`**, and **`Guides`**) at [melodic-software.github.io/agent-prompts](https://melodic-software.github.io/agent-prompts/) (built from `web/` with zero server state; custom profiles, local prompts, and custom vocabulary lists stay strictly in your browser). Downstream deployments may optionally expose a read-only opt-in organization profile (OFF by default) by setting repository Actions variables `OPT_IN_ORG_PROFILE_URL` (public `https://` raw Markdown URL) and optional `OPT_IN_ORG_PROFILE_NAME`.

### 1. Copy-Paste Starters (Recommended)

Browse [starters/README.md](starters/README.md) for clean `.md` starters you can copy with one click and submit directly to any AI session:

- **Universal anytime starters:** [starters/remote-fetch.md](starters/remote-fetch.md) (portable), [starters/remote-fetch-with-adapter.md](starters/remote-fetch-with-adapter.md) (with a canonical `<slug>` from [adapters/README.md](adapters/README.md)), [starters/remote-fetch-task.md](starters/remote-fetch-task.md) (composes `ROOT.md` + optional adapter + a saved task + optional per-task harness overlay), [starters/self-contained.md](starters/self-contained.md) (full inline `ROOT.md` + task boundary for offline or hybrid sessions), and [starters/standalone-universal.md](starters/standalone-universal.md) (zero-dependency, org- and harness-agnostic standalone prompt with `Overrides` + `Task` footer).
- **Focused workflow and reference starters:** Pre-routed remote-fetch openers for [requirements interviews](starters/requirements-interview.md), [architecture and design](starters/architecture-and-design.md), [debugging and recovery](starters/debug-and-recover.md), [adversarial review and audit](starters/review-and-audit.md), and [transcript mining and curation](starters/mine-and-curate-prompts.md).
- **Saved task prompts:** Browse [tasks/README.md](tasks/README.md) (sole catalog SSOT) for isolated, source-attributed task and audit prompts (`prompt.md` portable parameterized cores, optional `verbatim.md` originals, `## Quick Use` raw-URL handoff snippets, and optional `harnesses/<slug>.md` native capability overlays).
- **Human operator playbooks:** Browse [guides/README.md](guides/README.md) for practical human-facing playbooks (such as [guides/working-with-ai.md](guides/working-with-ai.md)) kept cleanly separated from agent-consumed `prompts/`.

Pin `main` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content. For system prompts or custom instructions, paste [prompts/ROOT.md](prompts/ROOT.md) directly without `---` or `## Task`.

### 2. Local CLI (`agent-prompts`)

Run the thin Node 24 CLI directly from a checkout (`cli/` workspace, zero runtime dependencies) to list catalog entries, compose prompts with the exact same engine as `web/`, or emit lifecycle cards and vocabularies without regenerating static bundles:

```bash
node cli/bin/agent-prompts.mjs list [prompts|cards|vocab|adapters|tasks|workflows] [--json]
node cli/bin/agent-prompts.mjs catalog
node cli/bin/agent-prompts.mjs compose [slug] [--mode compact|inline|task-only] [--adapter <slug>] \
  [--delivery ask-before-merge|end-to-end|ask-before-commit|read-only] \
  [--context progressive|exhaustive] [--stage <stage>] [--vocab <slug1,slug2>] \
  [--profile-url <url>] [--task "<text>"] [--json]
node cli/bin/agent-prompts.mjs card <slug...> [--json]
node cli/bin/agent-prompts.mjs vocab <slug...> [--format terms|diagnostic|urls] [--json]
```

Agents without a checkout can read the same list from [`catalog.json`](https://melodic-software.github.io/agent-prompts/catalog.json) ([schema](web/public/catalog.schema.json)): each item has its raw file URL at the published commit, its page link and its parameters.

After `npm ci`, you can also invoke the local workspace binary without hitting the npm registry via `npx --no-install agent-prompts <command>`. Pass `--repo <path>` to target any checkout dynamically; edits to files on disk are reflected immediately. Run `node cli/bin/agent-prompts.mjs help [command]` for all flags.

### 3. Mount Locally in a Repository

Copy or submodule `prompts/` into your project and add one pointer line in your repository instruction file directing agents to read `prompts/ROOT.md`. Attach at most one matching file from [adapters/](adapters/README.md) in your harness configuration when you want runtime-specific environment discovery and upstream documentation links. Repository-local rules take precedence over both the harness adapter and library defaults while keeping safety and truthfulness invariants intact.

## Repository Layout

```text
agent-prompts/
├── README.md                              # Repository overview and quick start
├── LICENSE                                # MIT License
├── .markdownlint-cli2.jsonc               # Narrow markdownlint overrides for prompt payloads and verbatim captures
├── lychee.toml                            # Narrow offline link exclusions for synced/verbatim files
├── scripts/
│   ├── check-prompts.sh                   # Structure, size, prose, starter-sync, merge-gate, and isolation validator
│   ├── check-prompts.test.sh              # Hermetic positive/negative test suite for check-prompts.sh
│   ├── check-test-lib.sh                  # Shared assertions and fixture helpers for both test suites
│   ├── check-vocabulary.sh                # Vocabulary validator called by check-prompts.sh
│   ├── check-vocabulary.test.sh           # Hermetic positive/negative test suite for check-vocabulary.sh
│   ├── pre-pr-check.sh                    # Read-only pre-PR parity wrapper (`checks.prePrCommand`)
│   ├── lib/check-common.sh                # Helpers sourced by both validators
│   └── lib/scan-vocab-slice.awk           # Slice heading and trailing-gloss scanner for check-vocabulary.sh
├── .github/workflows/
│   ├── maintenance-check-links-online.yml # Weekly and manual online link check via lychee
│   ├── pr-require-checks.yml              # CI pipeline (run-checks, check-prompts, check-web, check-evals)
│   └── release-deploy-pages.yml           # Builds web/ and publishes the static Composer to GitHub Pages
├── web/                                   # Static Prompt Composer app (Vite + React + strict TS, zero server state)
├── cli/                                   # Thin Node 24 CLI (`agent-prompts` bin) reusing `web/src/domain/` directly
├── starters/                              # Human copy-paste starter prompts (.md, zero meta-headers)
│   ├── README.md                          # Human index table covering all starters
│   ├── remote-fetch.md                    # Compact portable remote-fetch starter
│   ├── remote-fetch-with-adapter.md       # Compact remote-fetch starter with optional adapter line
│   ├── remote-fetch-task.md               # Compact remote-fetch starter composing Rules + Adapter + Task + Overlay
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
│   ├── cards/                             # Short composable lifecycle recency nudges and session controls + README.md catalog
│   ├── references/                        # On-demand lookup guides
│   ├── vocabulary/                        # On-demand atomic domain vocabularies + README.md index, flows/ catalog, and presets
│   └── workflows/                         # On-demand step-by-step procedures
├── guides/                                # Human-facing operator playbooks (non-agent prose)
│   ├── README.md                          # Guide catalog table
│   └── working-with-ai.md                 # Field-tested operator habits for working with AI agents
├── adapters/                              # Optional single-runtime discovery bindings (top-level sibling)
│   ├── README.md                          # Human catalog of canonical <slug> values and discovery contract
│   ├── _template.md                       # Vendor-free starter skeleton
│   ├── antigravity.md                     # Antigravity dynamic discovery and official upstream docs
│   ├── claude-code.md                     # Claude Code dynamic discovery and official upstream docs
│   ├── codex.md                           # Codex dynamic discovery and official upstream docs
│   ├── cursor.md                          # Cursor dynamic discovery and official upstream docs
│   └── gemini.md                          # Gemini CLI dynamic discovery and official upstream docs
└── tasks/                                 # Saved task and audit prompts (vertical slices, source-attributed)
    ├── README.md                          # Sole catalog SSOT of all saved task slices
    └── <slug>/                            # Imperative <verb>-<noun> vertical slice
        ├── README.md                      # Quick Use raw URLs, attribution, parameters, notes, overlay index
        ├── prompt.md                      # Layer-1 portable parameterized core (optional on verbatim-only slices)
        ├── verbatim.md                    # Optional untouched third-party capture
        └── harnesses/<slug>.md            # Optional Layer-2 single-harness native capability overlay
```

## Optional Harness Adapters

Every file under `prompts/` (`ROOT.md`, `README.md`, `cards/`, `references/`, `vocabulary/`, and `workflows/`) is strictly vendor-, tool-, model-, organization-, user-, and host-agnostic. Optional single-harness bindings live outside `prompts/` under [adapters/](adapters/README.md) at precedence rank 3, using dynamic environment discovery plus canonical upstream documentation links with zero hardcoded command or tool lists, zero cross-vendor bleed, and zero weakening of core invariants.

## Local Validation

Run the read-only pre-PR wrapper from the repository root before opening a pull request. It is the `checks.prePrCommand` in `automation.json` and runs shell syntax, JSON, the validator and both test suites, and the eval tests; it skips (with a `SKIP:` notice on stderr) the workspace typecheck and web/CLI tests when `node_modules` or `npm` is absent:

```bash
bash scripts/pre-pr-check.sh
```

The wrapper runs these standalone commands, which can also be run individually:

```bash
bash scripts/check-prompts.sh
bash scripts/check-prompts.test.sh
bash scripts/check-vocabulary.test.sh
```

CI also opens every document in a browser. To run that locally, use `npm --workspace web run test:browser` with these optional variables:

- `PAGE_URL`: test a published page instead of a fresh build.
- `BROWSER_ADAPTER`: a module whose `open(cleanUp)` returns a browser, such as one from the `browser-launcher` library in `melodic-software/games`.
- `SCREENSHOT_DIR`: save a picture of every tab.

The validator checks `prompts/` (override with `--prompts-dir <path>` or positional `<path>`) and auto-discovers the sibling `adapters/` (override with `--adapters-dir <path>`), `starters/` (override with `--starters-dir <path>`), `tasks/` (override with `--tasks-dir <path>`), and `guides/` (override with `--guides-dir <path>`) directories. To screen additional local-only terms without embedding private literals in the script, pass `--deny-file <path>` or set `CHECK_PROMPTS_DENY_FILE`.

## License

MIT — see [LICENSE](LICENSE).
