# Saved Task Prompts

Isolated, source-attributed task and audit prompts organized as self-contained vertical slices (`tasks/<slug>/`). Paste a slice's `prompt.md` standalone, hand its `## Quick Use` raw URL to any agent, or compose it via [starters/remote-fetch-task.md](../starters/remote-fetch-task.md) or [starters/README.md](../starters/README.md).

## Slice Structure

Each slice uses a lowercase imperative `<verb>-<noun>` directory name and separates concerns by filename contract:

- **`README.md`** — `Quick Use` raw URLs, standardized attribution (`Author`, optional `Date`, `Source`, `Mode`), parameter enum reference, optional execution notes, and harness overlay index.
- **`prompt.md`** — Layer-1 portable, parameterized core prompt (100% vendor-, harness-, model-, org-, and shouting-free; linted Markdown with one-click **Copy raw file**).
- **`verbatim.md`** — Optional untouched third-party prompt capture preserved verbatim for provenance or verbatim-only saves (exempt from vendor, shouting, and markdownlint checks; screened for host paths and secrets).
- **`harnesses/<slug>.md`** — Optional Layer-2 single-harness capability overlay that binds explicit native commands, skills, rule paths, or runtime pitfalls without duplicating `prompt.md` or bleeding across runtimes.

## Task Catalog

Closed category set: `Code Quality`, `Performance`, `Testing`, `UX & Copy`, `Agent Ops`, `Backlog`. Closed slot set: `Task`, `Overrides / Standalone`.

| Task Slice | Category | Slot | Files | Key Parameters | Harness Overlays | Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ablate-agent-text](ablate-agent-text/README.md) | Agent Ops | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `SURFACES`, `BUDGET_GUARDRAIL`, `TASK_COUNT`, `REPLICATES`, `PRUNE_RULE`, `CONDITIONS`, `OUTPUT_MODE`, `HARNESS_OVERLAY` | `antigravity`, `claude-code`, `cursor` | Lauren Tan (`@poteto`) / `pstack` |
| [apply-simplified-technical-english](apply-simplified-technical-english/README.md) | UX & Copy | Overrides / Standalone | `verbatim.md` | None (verbatim) | None | Thomas Yu (`@tommyyu`) / `@karpathy` |
| [audit-agent-harness](audit-agent-harness/README.md) | Agent Ops | Task | `prompt.md` | `SCOPE`, `AUDIT_SURFACE`, `UNATTENDED_RUNS`, `OUTPUT_MODE`, `HARNESS_OVERLAY` | `claude-code` | Lance Martin (adapted from claude.dev Unhobbling Agent Harnesses) |
| [audit-analysis-fidelity](audit-analysis-fidelity/README.md) | Code Quality | Task | `prompt.md` | `TARGET_ARTIFACTS`, `MAX_FINDINGS`, `OUTPUT_MODE` | None | Original (`agent-prompts`) |
| [audit-blast-radius](audit-blast-radius/README.md) | Code Quality | Task | `prompt.md`, `verbatim.md` | `TARGET_CHANGE`, `PROOF_FLOOR`, `OUTPUT_MODE` | None | Lauren Tan (`@poteto`) / `pstack` |
| [audit-branch-security](audit-branch-security/README.md) | Code Quality | Task | `prompt.md` | `BASE_REF`, `FOCUS_AREAS`, `CONFIDENCE_FLOOR`, `OUTPUT_MODE` | None | Original (`agent-prompts`) |
| [audit-codebase-simplification](audit-codebase-simplification/README.md) | Code Quality | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `STACK_FOCUS`, `OUTPUT_MODE` | None | Jakub Krehel (`@jakubkrehel`) |
| [audit-dependencies](audit-dependencies/README.md) | Code Quality | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `OPTIMIZE_FOR`, `OUTPUT_MODE` | None | Chris (`@_khrus`) |
| [audit-design-ux-dx](audit-design-ux-dx/README.md) | UX & Copy | Task | `prompt.md` | `SCOPE`, `DOMAINS`, `DESIGN_SYSTEM`, `OUTPUT_MODE` | None | Original (`agent-prompts`) |
| [audit-hot-path-queries](audit-hot-path-queries/README.md) | Performance | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `DATA_STORE`, `OUTPUT_MODE` | None | Mohak Bajaj (`@MohakBajaj5`) |
| [audit-unbounded-queries](audit-unbounded-queries/README.md) | Performance | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `PAGINATION_STYLE`, `MAX_PAGE_SIZE`, `SEED_ROW_COUNT`, `OUTPUT_MODE` | None | Mohak Bajaj (`@MohakBajaj5`) |
| [build-formal-verification-skill](build-formal-verification-skill/README.md) | Testing | Task | `prompt.md`, `verbatim.md` | `TARGET_SCOPE`, `PROPERTY`, `MODE`, `OUTPUT_MODE` | None | Lauren Tan (`@poteto`) / `pstack` |
| [build-run-verification-skill](build-run-verification-skill/README.md) | Testing | Task | `prompt.md` | `TARGET_SCOPE`, `OUTPUT_FORMAT`, `MODE` | None | Original (`agent-prompts`) |
| [distill-artifact](distill-artifact/README.md) | UX & Copy | Task | `prompt.md` | `TARGET`, `OUTPUT_MODE` | None | Original (`agent-prompts`) |
| [drain-repository-backlog](drain-repository-backlog/README.md) | Backlog | Task | `prompt.md` | `TARGET`, `WORK_SCOPE`, `STALE_PR_POLICY`, `WORK_ITEM_FILTER`, `UNCLEAR_ITEM_ACTION`, `DELIVERY_MODE`, `HARNESS_OVERLAY` | `antigravity`, `claude-code` | Original (`agent-prompts`) |
| [eliminate-layout-shifts](eliminate-layout-shifts/README.md) | UX & Copy | Task | `prompt.md`, `verbatim.md` | `APP_TARGET`, `VIEWPORTS`, `NETWORK_PROFILE`, `OUTPUT_MODE`, `HARNESS_OVERLAY` | `antigravity`, `claude-code` | Emil Kowalski (`@emilkowalski`) |
| [encode-recurring-mistakes](encode-recurring-mistakes/README.md) | Agent Ops | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `HISTORY_WINDOW`, `MIN_OCCURRENCES`, `OUTPUT_MODE` | None | Lauren Tan (`@poteto`) / `pstack` |
| [execute-vocabulary-backlog](execute-vocabulary-backlog/README.md) | Agent Ops | Task | `prompt.md` | `SCOPE`, `VOCABULARY_REFS`, `TRACKER_MODE`, `EXECUTION_MODE`, `DESIGN_SYSTEM_POSTURE`, `TIME_BUDGET` | None | Original (`agent-prompts`) |
| [hillclimb-metric](hillclimb-metric/README.md) | Performance | Task | `prompt.md` | `METRIC`, `TARGET`, `WORKLOAD`, `REGRESSION_GATE`, `OUTPUT_MODE`, `TIME_BUDGET`, `HARNESS_OVERLAY` | `antigravity`, `claude-code`, `cursor` | Lauren Tan (`@poteto`) / `pstack` |
| [interrogate-change](interrogate-change/README.md) | Code Quality | Task | `prompt.md`, `verbatim.md` | `TARGET_CHANGE`, `ADVERSARY_COUNT`, `OUTPUT_MODE`, `HARNESS_OVERLAY` | `antigravity`, `claude-code`, `cursor` | Lauren Tan (`@poteto`) / `pstack` |
| [iterate-visual-craft](iterate-visual-craft/README.md) | UX & Copy | Task | `prompt.md` | `TARGET_DELIVERABLE`, `EXECUTION_BUDGET`, `MAX_CRITIQUE_ROUNDS`, `REFERENCE_ARTIFACTS`, `OUTPUT_MODE` | None | Alex Albert / Addy Osmani (adapted from [claude.dev Playbook](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/)) |
| [optimize-slow-tests](optimize-slow-tests/README.md) | Testing | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `TOP_N`, `OUTPUT_MODE` | None | Chris (`@_khrus`) |
| [polish-technical-writing](polish-technical-writing/README.md) | UX & Copy | Task | `prompt.md` | `SCOPE`, `DOC_MODE`, `OUTPUT_MODE` | None | Lauren Tan (`@poteto`) / `pstack` |
| [prune-low-value-tests](prune-low-value-tests/README.md) | Testing | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `OUTPUT_MODE` | None | Pontus Abrahamsson (`@pontusab`) |
| [reframe-problem-vocabulary](reframe-problem-vocabulary/README.md) | Agent Ops | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `TERM_COUNT`, `NEIGHBOR_FIELDS`, `OUTPUT_MODE` | None | Lauren Tan (`@poteto`) / `pstack` |
| [research-topic-verified](research-topic-verified/README.md) | Agent Ops | Task | `prompt.md` | `RESEARCH_QUESTION`, `DECISION_CONTEXT`, `RECENCY_WINDOW` | None | Original (`agent-prompts`) |
| [rethink-project](rethink-project/README.md) | Code Quality | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `OPTION_COUNT`, `OUTPUT_MODE`, `TIME_BUDGET`, `MAX_ITERATIONS`, `HARNESS_OVERLAY` | `antigravity`, `claude-code` | Gabriel (`@gabriel1`) via Owen Gretzinger |
| [run-auditable-program](run-auditable-program/README.md) | Agent Ops | Task | `prompt.md` | `PROGRAM_GOAL`, `LOG_PATH`, `COMMIT_TRAIL`, `OUTPUT_MODE`, `TIME_BUDGET`, `HARNESS_OVERLAY` | `antigravity`, `claude-code`, `cursor` | Lauren Tan (`@poteto`) / `pstack` |
| [select-domain-vocabulary](select-domain-vocabulary/README.md) | Agent Ops | Task | `prompt.md` | `PROJECT_BRIEF`, `DOMAINS`, `SCOPE_CONSTRAINTS`, `MODE`, `MAX_SLICES_PER_PACKAGE`, `OUTPUT_MODE` | None | Original (`agent-prompts`) |
| [sharpen-prompt](sharpen-prompt/README.md) | Agent Ops | Task | `prompt.md`, `verbatim.md` | `DRAFT_PROMPT`, `PROTOTYPE_EXPERIMENTS` | None | Lauren Tan (`@poteto`) / `pstack` |
| [simplify-repository](simplify-repository/README.md) | Code Quality | Task | `prompt.md` | `SCOPE`, `INCLUDE_DOCS`, `VERIFY_LEVEL`, `DELIVERY_MODE`, `HARNESS_OVERLAY` | `antigravity`, `claude-code` | Original (`agent-prompts`) |
| [tighten-copywriting](tighten-copywriting/README.md) | UX & Copy | Task | `prompt.md`, `verbatim.md` | `SCOPE`, `AUDIENCE`, `OUTPUT_MODE` | None | Dave Jeffery (`@DaveJ`) |
| [vet-benchmark-claim](vet-benchmark-claim/README.md) | Performance | Task | `prompt.md`, `verbatim.md` | `CLAIM`, `BENCHMARK_SCOPE`, `RUNS_PER_SIDE`, `MODE` | None | Lauren Tan (`@poteto`) / `pstack` |

## Usage Notes

1. Open any slice's `README.md` to copy its 1-click `## Quick Use` raw-URL snippet, or open `prompt.md` (or `verbatim.md`) and click **Copy raw file**.
2. To compose a saved task with full operating rules and an optional session adapter, use [starters/remote-fetch-task.md](../starters/remote-fetch-task.md) (and optionally paste `tasks/apply-simplified-technical-english/verbatim.md` under `## Overrides`).
3. When running in a harness listed under `harnesses/`, pass or let the agent load the matching `harnesses/<slug>.md` overlay so native commands, skills, and rule paths are used without losing portability in `prompt.md`.
4. Every slice directory under `tasks/` must be listed in this catalog (`orphans = 0`) using a valid closed-set `Category` and `Slot`.
