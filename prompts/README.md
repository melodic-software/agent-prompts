# Universal Agent Prompt Pack

A portable, progressive-disclosure prompt pack for software engineering, research, design, review, and maintenance. Core files (`ROOT.md`, `README.md`, `modules/`, `workflows/`, and `adapters/_template.md`) contain zero vendor, model, tool, repository, organization, operating-system, or personal references, while optional harness adapters isolate runtime-specific bindings under `adapters/`.

## How Progressive Disclosure Works

Agents lose adherence as always-loaded instructions grow. This pack splits instructions into three loads:

1. **Always-loaded root ([ROOT.md](ROOT.md)):** Stays under 120 lines. It holds core invariants, precedence rules, three-tier boundaries, inline symptom triage, and a one-hop `Read when` routing table.
2. **On-demand modules and workflows:** Stay out of context until a task matches their trigger row in [ROOT.md](ROOT.md). Each file is self-contained and directly reachable in one hop.
3. **Optional harness adapters (`adapters/`):** Decoupled, single-runtime files that map generic core capabilities to native harness commands and tools at precedence rank 3 without weakening core invariants. Load at most one matching the active runtime, or omit them for pure portable mode.

## Quick Start

### Option 1: Paste Standalone (No Hosting Needed)

1. Open [ROOT.md](ROOT.md) and copy its full contents.
2. Paste it into your agent's system prompt, custom instructions, or conversation opener.
3. Leave `<PACK_BASE_URL>` and `<HARNESS_ADAPTER>` as-is. When no local or remote files are reachable, the agent follows the inline invariants and notes any unloaded module.

### Option 2: Host in Any Public Git Repository (Paste + On-Demand Fetch)

1. Copy the `prompts/` directory into a public git repository.
2. Copy the raw directory URL for `prompts/` from your git host (for example, `https://<raw-host>/<owner>/<repo>/<ref>/prompts`).
3. Replace `<PACK_BASE_URL>` on line 7 of [ROOT.md](ROOT.md) with that URL (without a trailing slash).
4. Optionally replace `<HARNESS_ADAPTER>` on line 8 of [ROOT.md](ROOT.md) with `adapters/<slug>.md` (see [adapters/README.md](adapters/README.md) for canonical slugs), or leave it unset for pure portable mode.
5. Paste the updated [ROOT.md](ROOT.md) into any agent that can fetch web URLs. When a trigger matches, the agent fetches `<PACK_BASE_URL>/<path>` on demand.

### Option 3: Mount Locally in a Repository

1. Copy or submodule the `prompts/` directory into your project.
2. Add a single pointer line in your repository instruction file directing agents to read [ROOT.md](ROOT.md) inside the mounted `prompts/` directory.
3. Repository-local instructions override this pack's defaults and harness adapters on project conventions while preserving safety and truthfulness invariants. If a matching file exists under `adapters/`, the agent loads that single adapter on demand; removing `adapters/` is safe when you want pure portable mode.

## Pack Layout

### Root Entry Point

- [ROOT.md](ROOT.md) — Always-loaded core invariants, boundaries, precedence, symptom triage, and one-hop routing table.

### Reference Modules (`modules/`)

- [modules/clarifying-and-scope.md](modules/clarifying-and-scope.md) — Ambiguity triage, clarifying questions, scope boundaries, and recording settled decisions.
- [modules/grounding-and-evidence.md](modules/grounding-and-evidence.md) — Primary-source research, recency checks, `path:line` and URL proof, and `Basis:` discipline.
- [modules/design-and-simplicity.md](modules/design-and-simplicity.md) — Problem-first option comparison, "when to use" criteria, single source of truth, and change decomposition.
- [modules/execution-and-safety.md](modules/execution-and-safety.md) — Write fences, branch/worktree isolation, deterministic command execution, injection safety, and workspace hygiene.
- [modules/verification-and-quality.md](modules/verification-and-quality.md) — Red/green TDD, characterization tests, per-finding regression tests, test authenticity, and verbatim proof.
- [modules/communication-and-handoff.md](modules/communication-and-handoff.md) — Scannable schemas, completion summaries, full open questions, partial progress, and session handoffs.
- [modules/prompt-maintenance.md](modules/prompt-maintenance.md) — Context budgets, adherence-focused authoring rules, evaluation triage, and anti-bloat pruning.

### Repeatable Workflows (`workflows/`)

- [workflows/grill-me-interview.md](workflows/grill-me-interview.md) — Structured multi-round requirements interview and read-only planning before coding.
- [workflows/debug-and-recover.md](workflows/debug-and-recover.md) — Reproduction, root-cause isolation, minimal fix, repeat-run flake checks, and loop recovery.
- [workflows/review-and-audit.md](workflows/review-and-audit.md) — Adversarial defect-only review, trust-boundary audit, rework verification, and closed-set sweeps.
- [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) — Mining session transcripts into durable, contradiction-free pack updates.

### Optional Harness Adapters (`adapters/`)

- [adapters/README.md](adapters/README.md) — Human catalog of available harness adapter slugs, setup instructions, and authoring rules.
- [adapters/_template.md](adapters/_template.md) — Reusable vendor-free skeleton for adding a new harness adapter.

## Extending and Maintaining the Pack

- **Keep every spoke one hop from [ROOT.md](ROOT.md):** When you add a module or workflow, add one matching row to the `Read when` table in [ROOT.md](ROOT.md). Avoid required chains between modules.
- **Respect size caps:** Keep [ROOT.md](ROOT.md) under 150 lines (target 70–120 lines). Keep each module and workflow concise; add a Markdown table of contents with at least three anchor links in the first 40 lines if any file exceeds 100 lines.
- **Require recurrence before adding rules:** Promote a lesson only after repeated evidence across sessions, and place it in the lowest-frequency tier (project linter or hook first, then a module or workflow, and [ROOT.md](ROOT.md) only for universal invariants).
- **Preserve strict core agnosticism:** Keep vendor names, model names, personal handles, organization names, private repositories, and machine paths out of core files (`ROOT.md`, `README.md`, `modules/`, `workflows/`, and `adapters/_template.md`). Isolate harness-specific tool and command bindings in a single dedicated file under `adapters/` built from [adapters/_template.md](adapters/_template.md).
- **Prune on model upgrades:** Follow [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) periodically to delete rules that models follow by default and resolve any overlapping directives.
