# Contributing to `agent-prompts`

Repository-local instructions for editing and validating this prompt library, its optional harness adapters, its human copy-paste starters, and its saved task prompt slices.

## Repository Boundaries

- Keep the distributable prompt library inside `prompts/` 100% free of vendor, harness, model, tool, organization, personal, operating-system, and host-path literals.
- Keep optional single-harness adapters in the top-level sibling `adapters/` directory outside `prompts/` so consumers can copy or fetch `prompts/` directly with zero vendor files.
- Keep human copy-paste starter prompts in the top-level sibling `starters/` directory (plain `.txt` files plus `starters/README.md`) outside `prompts/`.
- Keep saved, source-attributed task and audit prompts in the top-level sibling `tasks/` directory as vertical slices (`tasks/<slug>/`) outside `prompts/`.
- Keep repository-specific files (`README.md`, `AGENTS.md`, `LICENSE`, `scripts/`, `.github/`) outside `prompts/`.
- Keep `scripts/check-prompts.sh` standalone, executable (git mode `100755`), ShellCheck-clean against `standards/.shellcheckrc`, and free of private usernames or host paths.

## Structure and Size Contracts

- **Root budget:** Keep `prompts/ROOT.md` lean (~60–120 lines; hard cap 150 lines). Link every core reference (`prompts/references/*.md`) and workflow (`prompts/workflows/*.md`) directly from `prompts/ROOT.md` in one hop (`orphans = 0`, `chains = 0`).
- **Generic adapter hook:** Keep the adapter pointer in `prompts/ROOT.md` under `## Loading` only (not in the task-triggered `## Read When` table) as a backticked token (`` `adapters/<slug>.md` ``), never a Markdown link containing `<...>`.
- **Spoke and adapter budgets:** Target under 75 lines for `prompts/references/*.md`, under 45 lines for `prompts/workflows/*.md`, and 12–22 lines (editorial target; validator notice above 100 lines) for `adapters/<slug>.md` (hard cap 500 lines). Any reference, workflow, or adapter exceeding 100 lines requires a Markdown table of contents with at least three `](#` anchor links in its first 40 lines.
- **Prose rules:** Use active voice, precise conditions, bold for structural lead-in labels or first-use terms only, and zero all-caps shouting markers (`IMPORTANT`, `MUST`, `NEVER`, `CRITICAL`, `ALWAYS`).

## Starters Sync Contract

- **Verbatim self-contained sync:** `starters/self-contained.txt` must stay byte-for-byte synced with `prompts/ROOT.md` (with every `<PROMPTS_BASE_URL>` replaced by `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`) followed by the exact `\n---\n\n## Task\n\n<your task, goal, or question>\n` footer. Update `starters/self-contained.txt` in the same commit whenever `prompts/ROOT.md` changes.
- **Live raw URL resolution:** Every `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/<path>` URL inside `starters/*.txt` (ignoring `<...>` placeholders such as `<slug>` or `<path>`) must resolve to an existing file or directory in this repository.
- **Complete catalog:** Every `starters/*.txt` file must be linked in `starters/README.md` with zero uncataloged starters and zero meta-cruft headers in `.txt` files.

## Core Zero-Leak vs. Adapter and Task Isolation

- **Core files (`prompts/**`, `adapters/_template.md`, and `tasks/*/prompt.txt`):** Zero vendor, harness, model, tool, organization, personal, operating-system, or host-path literals.
- **Harness adapters (`adapters/<slug>.md`):** Use lowercase hyphenated filenames, follow dynamic environment discovery plus canonical upstream documentation links (zero hardcoded slash commands, tool names, skill names, or plugin lists), name only the target harness family (zero cross-vendor bleed), include zero `.md` links (`chains = 0`), operate at precedence rank 3 without weakening `ROOT.md` invariants, and stay cataloged in `adapters/README.md`.
- **Saved task slices (`tasks/<slug>/`):** Use lowercase imperative `<verb>-<noun>` directory names, catalog every slice in `tasks/README.md` (`orphans = 0`), include `README.md` (attribution, parameter enum table, harness overlay index) plus `prompt.txt` (portable parameterized core) and/or `verbatim.txt` (untouched third-party capture exempt from vendor/shouting bans while still screened for host paths), and keep optional task-specific native capability bindings in `harnesses/<slug>.md` with zero cross-vendor bleed and zero cross-file `.md` links (`chains = 0`).

## Verification

Run the validator, shell syntax, ShellCheck, and Markdown lint checks before committing or updating a pull request:

```bash
bash scripts/check-prompts.sh
bash -n scripts/check-prompts.sh
shellcheck --rcfile ../standards/.shellcheckrc scripts/check-prompts.sh
```

## Code Review Rules

Each line names a rule CI does not enforce; the linked file states it in full.

- Org-wide criteria: [`REVIEW.md`](https://github.com/melodic-software/standards/blob/main/REVIEW.md) in `melodic-software/standards`.
