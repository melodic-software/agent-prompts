# Contributing to `agent-prompts`

Repository-local instructions for editing and validating this prompt library and its optional harness adapters.

## Repository Boundaries

- Keep the distributable prompt library inside `prompts/` 100% free of vendor, harness, model, tool, organization, personal, operating-system, and host-path literals.
- Keep optional single-harness adapters in the top-level sibling `adapters/` directory outside `prompts/` so consumers can copy or fetch `prompts/` directly with zero vendor files.
- Keep repository-specific files (`README.md`, `AGENTS.md`, `LICENSE`, `scripts/`, `.github/`) outside `prompts/`.
- Keep `scripts/check-prompts.sh` standalone, executable (git mode `100755`), ShellCheck-clean against `standards/.shellcheckrc`, and free of private usernames, organization names, or host paths.

## Structure and Size Contracts

- **Root budget:** Keep `prompts/ROOT.md` lean (~60–120 lines; hard cap 150 lines). Link every core reference (`prompts/references/*.md`) and workflow (`prompts/workflows/*.md`) directly from `prompts/ROOT.md` in one hop (`orphans = 0`, `chains = 0`).
- **Generic adapter hook:** Keep the adapter pointer in `prompts/ROOT.md` under `## Loading` only (not in the task-triggered `## Read When` table) as a backticked token (`` `adapters/<slug>.md` ``), never a Markdown link containing `<...>`.
- **Spoke and adapter budgets:** Target under 75 lines for `prompts/references/*.md`, under 45 lines for `prompts/workflows/*.md`, and 12–22 lines (editorial target; validator notice above 100 lines) for `adapters/<slug>.md` (hard cap 500 lines). Any reference, workflow, or adapter exceeding 100 lines requires a Markdown table of contents with at least three `](#` anchor links in its first 40 lines.
- **Prose rules:** Use active voice, precise conditions, bold for structural lead-in labels or first-use terms only, and zero all-caps shouting markers (`IMPORTANT`, `MUST`, `NEVER`, `CRITICAL`, `ALWAYS`).

## Core Zero-Leak vs. Adapter Isolation

- **Core files (`prompts/**` and `adapters/_template.md`):** Zero vendor, harness, model, tool, organization, personal, operating-system, or host-path literals.
- **Harness adapters (`adapters/<slug>.md`):** Use lowercase hyphenated filenames, follow dynamic environment discovery plus canonical upstream documentation links (zero hardcoded slash commands, tool names, skill names, or plugin lists), name only the target harness family (zero cross-vendor bleed), include zero `.md` links (`chains = 0`), operate at precedence rank 3 without weakening `ROOT.md` invariants, and stay cataloged in `adapters/README.md`.

## Verification

Run the validator, shell syntax, ShellCheck, and Markdown lint checks before committing or updating a pull request:

```bash
bash scripts/check-prompts.sh
bash -n scripts/check-prompts.sh
shellcheck --rcfile ../standards/.shellcheckrc scripts/check-prompts.sh
```
