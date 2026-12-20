# Agent Operating Prompts

A portable prompt library for software engineering, research, architecture, review, and maintenance. Every file inside `prompts/` (`ROOT.md`, `README.md`, `references/`, `vocabulary/`, and `workflows/`) contains zero vendor, model, tool, repository, organization, operating-system, or personal literals.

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

Copy [ROOT.md](ROOT.md) verbatim (opening with `# Operating Rules`). Leave **Prompts base** and **Harness adapter** under `## Loading` unchanged for offline mode, or substitute your raw `https://<raw-host>/<owner>/<repo>/<ref>/prompts` base URL (and optional raw adapter URL) for hybrid mode so matching rows in `## Read When` fetch on demand.

For single-message chat paste, append a task boundary at the end:

```markdown
---

## Task

<your task, goal, or question>
```

For system prompts or custom instructions, paste [ROOT.md](ROOT.md) as-is without `---` or `## Task`.

### Mount Locally in a Repository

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

### Domain Vocabularies (`vocabulary/`)

- [vocabulary/product-discovery-and-requirements.md](vocabulary/product-discovery-and-requirements.md) — Problem framing, opportunity trees, risk/scoping, specifications, and experimentation.
- [vocabulary/ux-psychology-ia-and-flows.md](vocabulary/ux-psychology-ia-and-flows.md) — Cognitive laws, usability heuristics, information architecture, navigation, forms, and microcopy.
- [vocabulary/visual-design-and-layout.md](vocabulary/visual-design-and-layout.md) — Gestalt hierarchy, spatial rhythm, typography, color contrast, responsive layout, and data visualization.
- [vocabulary/interaction-motion-and-ui-states.md](vocabulary/interaction-motion-and-ui-states.md) — Affordances, responsiveness thresholds, motion physics, pointer/overlay ergonomics, and UI state matrices.
- [vocabulary/accessibility-i18n-and-ethics.md](vocabulary/accessibility-i18n-and-ethics.md) — POUR/WCAG 2.2, assistive tech, keyboard mechanics, i18n/RTL, and deceptive-pattern prevention.
- [vocabulary/design-systems-and-visual-qa.md](vocabulary/design-systems-and-visual-qa.md) — Design tokens, headless component APIs, brownfield governance, and visual regression QA.
- [vocabulary/software-architecture-and-domain-modeling.md](vocabulary/software-architecture-and-domain-modeling.md) — Deep modules, architectural styles, strategic and tactical DDD, and brownfield modernization.
- [vocabulary/concurrency-and-runtime-performance.md](vocabulary/concurrency-and-runtime-performance.md) — Concurrency hazards, deterministic state, latency/scalability laws, hardware sympathy, and profiling.
- [vocabulary/distributed-systems-and-data-storage.md](vocabulary/distributed-systems-and-data-storage.md) — Consensus, consistency, transactions, storage engines, caching, search, and event streaming.
- [vocabulary/security-and-trust-boundaries.md](vocabulary/security-and-trust-boundaries.md) — Threat modeling, identity/authz, applied cryptography, vulnerability classes, isolation, and supply chain.
- [vocabulary/reliability-sre-and-observability.md](vocabulary/reliability-sre-and-observability.md) — SLOs, resilience patterns, telemetry, progressive delivery, capacity/FinOps, DR, and incidents.
- [vocabulary/dx-apis-clis-and-docs.md](vocabulary/dx-apis-clis-and-docs.md) — API/protocol contracts, SDK ergonomics, CLI craft, diagnostics, and Diátaxis documentation.
- [vocabulary/testing-verification-and-formal-methods.md](vocabulary/testing-verification-and-formal-methods.md) — Test architecture, fuzz/property/mutation/contract/simulation testing, static analysis, and formal specs.
- [vocabulary/ai-agent-engineering-and-evals.md](vocabulary/ai-agent-engineering-and-evals.md) — Error analysis, judge calibration, agent tool/context engineering, RAG evaluation, and AI reliability.
- [vocabulary/images-and-color-science.md](vocabulary/images-and-color-science.md) — Colorimetry, raster sampling/compositing, HDR codecs, streaming video, and computational imaging.
- [vocabulary/realtime-graphics.md](vocabulary/realtime-graphics.md) — GPU pipeline budgets, global illumination, shadows, PBR materials, post-processing, and XR rendering.
- [vocabulary/audio-and-acoustics.md](vocabulary/audio-and-acoustics.md) — Spatial 3D audio, acoustic propagation, adaptive/procedural sound, loudness standards, and real-time DSP.
- [vocabulary/video-games.md](vocabulary/video-games.md) — Game feel, animation, loops, game AI, physics/collision, multiplayer netcode, and game QA.

### Step-by-Step Workflows (`workflows/`)

- [workflows/requirements-interview.md](workflows/requirements-interview.md) — Structured multi-round requirements interview and read-only planning before coding.
- [workflows/debug-and-recover.md](workflows/debug-and-recover.md) — Loop recovery, idempotent retries, deterministic reproduction, root-cause isolation, minimal fix, and flake verification.
- [workflows/review-and-audit.md](workflows/review-and-audit.md) — Adversarial defect-only review, trust-boundary checks, rework re-audit, and closed-set acyclic sweeps.
- [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) — Mining session transcripts into durable, contradiction-free prompt updates.

## Maintenance

- Follow [references/prompt-maintenance.md](references/prompt-maintenance.md) for context budgets, one-hop routing, adherence prose standards, zero-leak portability, and evaluation triage.
- Follow [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) periodically to distill recurring signals, consolidate duplicates, and prune rules that newer models follow natively.
