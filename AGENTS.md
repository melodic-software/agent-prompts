# Contributing to `agent-prompts`

Repository-local instructions for editing and validating this prompt library, its optional harness adapters, its human copy-paste starters, and its saved task prompt slices.

## Repository Boundaries

- Keep the distributable prompt library inside `prompts/` 100% free of vendor, harness, model, tool, organization, personal, operating-system, and host-path literals.
- Keep optional single-harness adapters in the top-level sibling `adapters/` directory outside `prompts/` so consumers can copy or fetch `prompts/` directly with zero vendor files.
- Keep human copy-paste starter prompts in the top-level sibling `starters/` directory (`.md` files plus `starters/README.md`) outside `prompts/`.
- Keep saved, source-attributed task and audit prompts in the top-level sibling `tasks/` directory as vertical slices (`tasks/<slug>/`) outside `prompts/`.
- Keep repository-specific files (`README.md`, `AGENTS.md`, `LICENSE`, `.markdownlint-cli2.jsonc`, `lychee.toml`, `lefthook.yml`, `package.json`, `knip.json`, `automation.json`, `docs/`, `web/`, `scripts/`, `.github/`) outside `prompts/`.
- Automation config: [`automation.json`](automation.json) configures checks, ratchets, and review stages under `schemas/v1/automation.schema.json`.
- Keep the static Prompt Composer web app (`web/src/`) 100% free of organization, user, day-job, private-stack, or external CDN literals; derive repository slugs at build time in `web/scripts/build-manifest.mjs`, keep all custom profiles and local prompts strictly in browser `localStorage`, and treat any deploy-time org profile URL (`VITE_OPT_IN_ORG_PROFILE_URL`) as strictly opt-in (OFF by default).
- Keep `scripts/check-prompts.sh`, `scripts/check-vocabulary.sh`, `scripts/check-prompts.test.sh`, and `scripts/check-vocabulary.test.sh` standalone POSIX/Bash scripts with zero external runtime dependencies, executable (git mode `100755`), ShellCheck-clean against `standards/.shellcheckrc`, comment-lint clean, and free of private usernames or host paths (`check-prompts.sh` delegates vocabulary validation to sibling `check-vocabulary.sh` or `<prompts-dir>/../scripts/check-vocabulary.sh`).

## Structure and Size Contracts

- **Root budget:** Keep `prompts/ROOT.md` lean (~60–120 lines; hard cap 150 lines) so added always-loaded lines do not dilute adherence (`prompts/references/prompt-maintenance.md`). Link every core reference (`prompts/references/*.md`) and workflow (`prompts/workflows/*.md`) directly from `prompts/ROOT.md` in one hop (`orphans = 0`, `chains = 0`).
- **Generic adapter hook:** Keep the adapter pointer in `prompts/ROOT.md` under `## Loading` only (not in the task-triggered `## Read When` table) as a backticked token (`` `adapters/<slug>.md` ``), never a Markdown link containing `<...>`.
- **Spoke and adapter budgets:** Target under 75 lines for `prompts/references/*.md`, under 45 lines for `prompts/workflows/*.md`, and 12–22 lines (editorial target; validator notice above 100 lines) for `adapters/<slug>.md` and `tasks/*/harnesses/<slug>.md` (hard cap 500 lines). Any checked file exceeding 100 lines (`prompts/README.md`, spokes, adapters, starters, `tasks/*/prompt.md`, `tasks/*/README.md`, `tasks/*/harnesses/*.md`) requires a Markdown table of contents with at least three `](#` anchor links in its first 40 lines.
- **Prose rules:** Use active voice, precise conditions, bold for structural lead-in labels or first-use terms only, and zero all-caps shouting markers (`IMPORTANT`, `MUST`, `NEVER`, `CRITICAL`, `ALWAYS`).
- **Narrow lint exclusions:** `.markdownlint-cli2.jsonc` ignores only `tasks/*/verbatim.md` (untouched third-party captures) and disables only `MD041` (`combine: "merge"`) on `["starters/*.md", "!starters/README.md", "tasks/*/prompt.md"]` so pasteable payloads do not need an artificial `# H1` header while enforcing every other rule across 100% of authored prompts. `lychee.toml` excludes only `starters/self-contained.md` (byte-for-byte synced with `prompts/ROOT.md`, whose links are verified directly) and `tasks/*/verbatim.md`.

## Starters Sync Contract

- **Verbatim self-contained sync:** `starters/self-contained.md` must stay byte-for-byte synced with `prompts/ROOT.md` (with every `<PROMPTS_BASE_URL>` replaced by `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`) followed by the exact `\n---\n\n## Task\n\n<your task, goal, or question>\n` footer. Update `starters/self-contained.md` in the same commit whenever `prompts/ROOT.md` changes.
- **Live raw URL resolution:** Every `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/<path>` URL inside `starters/*.md` and `tasks/*/README.md` (ignoring `<...>` placeholders such as `<slug>` or `<task-slug>`) must resolve to an existing file or directory in this repository.
- **Complete catalog:** Every `starters/*.md` file (excluding `starters/README.md`) must be linked in `starters/README.md` with zero uncataloged starters, zero stray `.txt` or nested files, and zero meta-cruft headers.

## Core Zero-Leak vs. Adapter and Task Isolation

- **Core zero-leak files (`prompts/**`, `adapters/_template.md`, `starters/standalone-universal.md`, and `tasks/*/prompt.md`):** Zero vendor, harness, model, tool, organization, personal, operating-system, or host-path literals; `starters/standalone-universal.md` additionally allows zero `https?://` URLs and zero org/repo literals (`melodic-software`, `agent-prompts`). Static model tokens (`opus`, `sonnet`, `haiku`, `fable`, `mythos`, `gpt`, `gpt-*`, `o1`/`o3`/`o4`, `flash-lite`, `llama*`, `qwen*`, `deepseek`, `mistral`, `claude-<version>`, `gemini-<version>`) are banned across `prompts/**`, `adapters/**` (excluding `README.md`), `starters/*.md` (excluding `README.md`), `tasks/*/prompt.md`, and `tasks/*/harnesses/*.md`.
- **Harness adapters (`adapters/<slug>.md`):** Use lowercase hyphenated filenames registered in `scripts/check-prompts.sh`, follow dynamic environment discovery plus canonical upstream documentation links (zero hardcoded slash commands, tool names, skill names, or plugin lists), name only the target harness family (zero cross-vendor bleed; `google` is allowed only for `antigravity` and `gemini`), include zero `.md` links (`chains = 0`), operate at precedence rank 3 without weakening `ROOT.md` invariants, and stay cataloged in `adapters/README.md`.
- **Saved task slices (`tasks/<slug>/`):** Use lowercase imperative `<verb>-<noun>` directory names, catalog every slice in `tasks/README.md` (`orphans = 0`) using the closed `Category` (`Code Quality`, `Performance`, `Testing`, `UX & Copy`, `Agent Ops`, `Backlog`) and `Slot` (`Task`, `Overrides / Standalone`) sets. Allowed slice files are strictly `README.md`, `prompt.md`, `verbatim.md`, and `harnesses/<registered-slug>.md`. Every `README.md` includes standardized `## Attribution` (`Author`, optional `Date`, `Source`, `Mode`) plus optional `## Quick Use`, `## Parameters` (1:1 name/default parity with `prompt.md`), `## Execution Notes`, and `## Harness Overlays`, linking every `prompt.md`, `verbatim.md`, and `harnesses/<slug>.md` present. Keep `harnesses/<slug>.md` single-vendor isolated with zero static model tokens and zero cross-file `.md` links (`chains = 0`).

## Verification

Run the validator, its test suite, shell syntax, ShellCheck, Markdown lint, offline link, typo, and secret checks before committing or updating a pull request:

```bash
bash scripts/check-prompts.sh
bash scripts/check-prompts.test.sh
bash scripts/check-vocabulary.test.sh
bash -n scripts/check-prompts.sh scripts/check-vocabulary.sh scripts/check-prompts.test.sh scripts/check-vocabulary.test.sh
shellcheck --rcfile ../standards/.shellcheckrc scripts/check-prompts.sh scripts/check-vocabulary.sh scripts/check-prompts.test.sh scripts/check-vocabulary.test.sh
npm run typecheck
npm test
npm run build
```

## Code Review Rules

Each line names a rule CI does not enforce; the linked file states it in full.

- Org-wide criteria: [`REVIEW.md`](https://github.com/melodic-software/standards/blob/main/REVIEW.md) in `melodic-software/standards`.
