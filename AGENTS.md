# Contributing to `agent-prompts`

Repository-local instructions for editing and validating this prompt pack.

## Repository Boundaries

- Keep the distributable prompt pack inside `prompts/`. Repository-specific files (`README.md`, `AGENTS.md`, `LICENSE`, `scripts/`, `.github/`) stay outside `prompts/` so consumers can copy or fetch `prompts/` directly without organization coupling.
- Keep `scripts/check-prompts.sh` standalone, executable (git mode `100755`), ShellCheck-clean, and free of private usernames, organization names, or host paths.

## Progressive-Disclosure and Size Contracts

- **Root budget:** Keep `prompts/ROOT.md` between 70 and 120 lines (hard cap 150 lines). Every core module (`prompts/modules/*.md`) and workflow (`prompts/workflows/*.md`) is linked directly from `prompts/ROOT.md` in one hop (`orphans = 0`, `chains = 0`).
- **Generic adapter hook:** Keep the adapter pointer in `prompts/ROOT.md` as a backticked token (`` `adapters/<slug>.md` ``), not a Markdown link containing `<...>`.
- **Spoke and adapter budgets:** Keep each module, workflow, and adapter concise (target under 50 lines; hard cap 500 lines). Any file under a `prompts/` subdirectory exceeding 100 lines requires a Markdown table of contents with at least three `](#` anchor links in its first 40 lines.
- **Prose rules:** Use active voice, precise thresholds, bold for structural lead-in labels only, and zero all-caps shouting markers.

## Core Zero-Leak vs. Adapter Isolation

- **Core files (`prompts/ROOT.md`, `prompts/README.md`, `prompts/modules/*`, `prompts/workflows/*`, `prompts/adapters/_template.md`):** Zero vendor, harness, model, tool, organization, personal, operating-system, or host-path literals.
- **Harness adapters (`prompts/adapters/<slug>.md`):** Use lowercase hyphenated filenames, name only the target harness family (zero cross-vendor bleed), map tools and commands at precedence rank 3 without weakening Tier 0 invariants, include zero `.md` links (`chains = 0`), and keep `prompts/adapters/README.md` in sync.

## Verification

Run the validator and syntax checks before committing or updating a pull request:

```bash
bash scripts/check-prompts.sh
bash -n scripts/check-prompts.sh
shellcheck -x scripts/check-prompts.sh
```
