# Agent Operating Prompts

A portable prompt library for software engineering, research, architecture, review, and maintenance. Every file inside `prompts/` (`ROOT.md`, `README.md`, `cards/`, `references/`, `vocabulary/`, and `workflows/`) contains zero vendor, model, tool, repository, organization, operating-system, or personal literals, except published standards and named techniques.

## Quick Start

### Form A: Compact Remote-Fetch Opener (Web or Shell-Capable Agents)

Host `prompts/` (and optionally a sibling `adapters/` directory) in a public git repository, then paste this opener with your raw URLs (omit `Adapter` for portable mode):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):
- Rules: https://<raw-host>/<owner>/<repo>/<ref>/prompts/ROOT.md
- Prompts base: https://<raw-host>/<owner>/<repo>/<ref>/prompts
- Adapter (optional): https://<raw-host>/<owner>/<repo>/<ref>/adapters/<slug>.md

---

## Task

<your task, goal, or question>
```

Pin `<ref>` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content.

### Form B: Full Self-Contained Prompt (Offline, Hybrid, or System Prompt)

Copy [ROOT.md](ROOT.md) verbatim (opening with `# Operating Rules`). Leave `<PROMPTS_BASE_URL>` and `<HARNESS_ADAPTER>` under `## Loading` unchanged for offline mode, or substitute your raw `https://<raw-host>/<owner>/<repo>/<ref>/prompts` base URL (and optional raw adapter URL) for hybrid mode so matching rows in `## Read When` fetch on demand. In offline mode, also paste [kernel.json](kernel.json), which `ROOT.md` applies first.

For single-message chat paste, append a task boundary at the end:

```markdown
---

## Task

<your task, goal, or question>
```

For system prompts or custom instructions, paste [ROOT.md](ROOT.md) without `---` or `## Task`. Unless the agent has a local `prompts/` folder, replace `<PROMPTS_BASE_URL>` with your raw `prompts/` URL.

### Mount Locally in a Repository

1. Copy or submodule `prompts/` into your project.
2. Add one pointer line in your repository instruction file directing agents to read [ROOT.md](ROOT.md).
3. Repository-local rules override library defaults and optional harness adapters on project conventions while keeping safety and truthfulness invariants intact.

## Layout

### Entry Point

- [ROOT.md](ROOT.md) — Core invariants, boundaries, precedence, symptom triage, and `Read When` routing table.
- [kernel.json](kernel.json) — Turn-0 engineering kernel that `ROOT.md` applies first; source of the generated engineering-rules starter and card.

### Reference Guides (`references/`)

- [references/clarifying-and-scope.md](references/clarifying-and-scope.md) — Unified HIL Alignment Contract (Class A/B/C execution and review posture, mandatory midstream interrupts), ambiguity triage, clarifying questions, readiness contracts, and persisted decisions.
- [references/grounding-and-evidence.md](references/grounding-and-evidence.md) — Live-state verification, five epistemic categories, citation discipline, recency checks, and reversible experiments.
- [references/architecture-and-design.md](references/architecture-and-design.md) — Problem-first option analysis, modular boundaries, capability ports and Anti-Corruption Layers, concurrency, resilience, cache freshness, scale-out, and declarative config.
- [references/code-craft.md](references/code-craft.md) — Concrete naming, English-reading conditionals, `Result`-over-exceptions, always-valid models, exact primitives, pragmatic REST, BFF/RLS auth, 4-state UI unions, and clean dead-code cutovers (repository conventions win unless they weaken security).
- [references/execution-and-safety.md](references/execution-and-safety.md) — Write fences, branch isolation, least privilege, zero-trust controls, scripting zero-judgment work, steady-flow coordination, and workspace cleanup.
- [references/verification-and-quality.md](references/verification-and-quality.md) — Red/green TDD, flake-free scoped hermetic tests, static-analysis ratchets, bounded formal checks, and AI evals.
- [references/observability-and-controls.md](references/observability-and-controls.md) — White-box human-agent parity, structured OpenTelemetry diagnostics, deterministic replay, live controls, native overlays, measurable quality attributes, and performance profiling.
- [references/communication-and-handoff.md](references/communication-and-handoff.md) — Dual-audience schemas, completion summaries, copy-pasteable manual commands, ETA/closeout, and handoffs.
- [references/prompt-maintenance.md](references/prompt-maintenance.md) — Adherence prose rules, eval triage, and anti-bloat pruning (structural budgets, routing, and portability are enforced by `scripts/check-prompts.sh`).
- [references/harness-design.md](references/harness-design.md) — Structure calibration, final-gate verification with bounded retries, general vs. narrow tool design, multi-agent calibration, resource/time signals, and unattended problem reporting.

### Injectable Cards (`cards/`)

- [cards/README.md](cards/README.md) — Single source of truth for short, composable lifecycle recency nudges (`0 Discover` through `5 Deliver`) and `Anytime` session controls (zero startup tokens).

### Domain Vocabularies (`vocabulary/`)

- [vocabulary/README.md](vocabulary/README.md) — Single source of truth for all atomic domain term lists, usage framing, and curated presets across visual design, UX, product, DX, SDLC, AI, languages, architecture, data, systems, security, operations, games, graphics, imaging, video, visual arts, performing arts, and audio.

### Step-by-Step Workflows (`workflows/`)

- [workflows/requirements-interview.md](workflows/requirements-interview.md) — Structured multi-round Class B requirements interview and read-only Alignment Contract before coding.
- [workflows/debug-and-recover.md](workflows/debug-and-recover.md) — Loop recovery, idempotent retries, deterministic reproduction, root-cause isolation, minimal fix, and flake verification.
- [workflows/review-and-audit.md](workflows/review-and-audit.md) — Adversarial defect-only review, trust-boundary checks, rework re-audit, and closed-set acyclic sweeps.
- [workflows/cloud-orchestrate.md](workflows/cloud-orchestrate.md) — Capability-based local/remote decision boundary, event-driven dispatch and await loop, and artifact synthesis.
- [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) — Mining session transcripts into durable, contradiction-free prompt updates.

## Maintenance

- Run `scripts/check-prompts.sh` for mechanical enforcement of context budgets, one-hop routing, TOC thresholds, and zero-leak portability, and follow [references/prompt-maintenance.md](references/prompt-maintenance.md) for adherence prose standards, evaluation triage, and anti-bloat pruning.
- Follow [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) periodically to distill recurring signals, consolidate duplicates, and prune rules that newer models follow natively.
