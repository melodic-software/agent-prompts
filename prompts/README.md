# Universal Agent Operating Prompts

A portable prompt library for software engineering, research, architecture, review, and maintenance. Every file inside `prompts/` (`ROOT.md`, `README.md`, `references/`, and `workflows/`) contains zero vendor, model, tool, repository, organization, operating-system, or personal literals.

## Quick Start

### Option 1: Paste Standalone (No Hosting Needed)

1. Copy [ROOT.md](ROOT.md) into your agent's system prompt, custom instructions, or conversation opener.
2. Leave **Prompts base** and **Harness adapter** under `## Loading` unchanged to use the inline invariants and boundaries directly.

### Option 2: Host in Any Public Git Repository (Paste + On-Demand Fetch)

1. Copy `prompts/` (and optionally a sibling `adapters/` directory) into a public git repository.
2. Under `## Loading` in [ROOT.md](ROOT.md), set **Prompts base** (`<PROMPTS_BASE_URL>`) to the raw base URL of `prompts/` without a trailing slash (for example, `https://<raw-host>/<owner>/<repo>/<ref>/prompts`).
3. Optionally set **Harness adapter** (`<HARNESS_ADAPTER>`) to `<REPO_BASE_URL>/adapters/<slug>.md`, or leave it unset for portable mode.
4. Paste the updated [ROOT.md](ROOT.md) into any web-capable agent; matching rows in `## Read When` fetch `<PROMPTS_BASE_URL>/<path>` on demand.

### Option 3: Mount Locally in a Repository

1. Copy or submodule `prompts/` into your project.
2. Add one pointer line in your repository instruction file directing agents to read [ROOT.md](ROOT.md).
3. Repository-local rules override library defaults and optional harness adapters on project conventions while keeping safety and truthfulness invariants intact.

## Layout

### Entry Point

- [ROOT.md](ROOT.md) — Core invariants, boundaries, precedence, symptom triage, and `Read When` routing table.

### Reference Guides (`references/`)

- [references/clarifying-and-scope.md](references/clarifying-and-scope.md) — Ambiguity triage, pre-escalation preparation, clarifying questions, readiness contracts, and persisted decisions.
- [references/grounding-and-evidence.md](references/grounding-and-evidence.md) — Live-state verification, five epistemic categories, citation discipline, recency checks, and reversible experiments.
- [references/architecture-and-design.md](references/architecture-and-design.md) — Option analysis, vertical slices, SOLID, patterns, clean code, boundary validation, externalized config, DRY/SSOT, and clean cutovers.
- [references/execution-and-safety.md](references/execution-and-safety.md) — Write fences, branch isolation, least privilege, zero-trust controls, scripting zero-judgment work, steady-flow coordination, and workspace cleanup.
- [references/verification-and-quality.md](references/verification-and-quality.md) — Red/green TDD, hermetic tests, static-analysis ratchets, 13 quality families, assessable criteria, observability, baselines, and AI evals.
- [references/communication-and-handoff.md](references/communication-and-handoff.md) — Dual-audience schemas, completion summaries, copy-pasteable manual commands, ETA/closeout, and handoffs.
- [references/prompt-maintenance.md](references/prompt-maintenance.md) — Context budgets, adherence prose rules, eval triage, and anti-bloat pruning.

### Step-by-Step Workflows (`workflows/`)

- [workflows/requirements-interview.md](workflows/requirements-interview.md) — Structured multi-round requirements interview and read-only planning before coding.
- [workflows/debug-and-recover.md](workflows/debug-and-recover.md) — Loop recovery, idempotent retries, deterministic reproduction, root-cause isolation, minimal fix, and flake verification.
- [workflows/review-and-audit.md](workflows/review-and-audit.md) — Adversarial defect-only review, trust-boundary checks, rework re-audit, and closed-set acyclic sweeps.
- [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) — Mining session transcripts into durable, contradiction-free prompt updates.

## Maintenance

- Follow [references/prompt-maintenance.md](references/prompt-maintenance.md) for context budgets, one-hop routing, adherence prose standards, zero-leak portability, and evaluation triage.
- Follow [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) periodically to distill recurring signals, consolidate duplicates, and prune rules that newer models follow natively.
