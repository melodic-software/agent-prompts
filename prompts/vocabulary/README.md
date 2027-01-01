# Domain Vocabulary

Atomic domain term lists organized into 18 bounded contexts across four macro families, paired with staged lifecycle flows in `flows/README.md`. Read this index first, then open only the matching sub-indexes, then only the matching `<slug>.md` slices.

## Usage

- **Guided lifecycle flows:** For end-to-end projects, start with `## Guided Flows` below.
- **Three-hop progressive disclosure:** Pick 1–3 relevant domains from `## Domains` (or one preset, which may span more), open only those `<domain>/README.md` sub-indexes to filter slices by `Scope` and `When to Load`, and fetch only the matched `<slug>.md` files.
- **Cross-domain traversal:** Follow `Related` slugs in each sub-index; never bulk-load unrelated folders.
- **Precision hooks, not checklists:** Apply only concepts that solve a real constraint at the task's scale and criticality.
- **Brownfield alignment by default:** Follow established design systems, architectures, and local glossaries first; challenge them only when live evidence proves migration value outweighs cost.
- **Ambiguous terms:** Where a gloss says to ask, look first in reference images, style guides, and existing assets; ask the user only when they do not settle it.
- **Terms of the field only (only when maintaining this vocabulary or its web UI):** List a term only when independent sources of its field use it. No coined terms, house rules, or personal preferences. A gloss reports what the field says, including where it disagrees, and recommends nothing of its own.
- **Canonical ordering (only when maintaining this vocabulary or its web UI):** Order sub-indexes and slices conceptually—Macro → Micro and foundational → applied → guardrails (preserving canonical models such as POUR and lifecycle stages); use alphabetical order only for flat lookup registries and optional UI sort controls.
- **Path resolution:** Slices live at `prompts/vocabulary/<domain>/<slug>.md` locally or `<PROMPTS_BASE_URL>/vocabulary/<domain>/<slug>.md` when fetching remotely. Preset and `Related` slugs omit the domain; each slug exists in one domain only, so find its folder by filename search locally or in the likeliest sub-index remotely; never guess a URL.

## Domains

| Domain | Family | Index | Slices | Covers |
| :--- | :--- | :--- | :--- | :--- |
| Product | Product Experience | [product/README.md](product/README.md) | 9 | Discovery, PRDs, project planning, creative production pipelines, experimentation, retention pricing, gamification, marketing, and copywriting |
| User Experience | Product Experience | [ux/README.md](ux/README.md) | 16 | User research, IA, user flows, usability, interaction, UI components, lists and tables, UI states, forms, accessibility, i18n, AI UX, psychology, ethics, and UX writing |
| Visual Design | Product Experience | [design/README.md](design/README.md) | 19 | Art direction, concept art, game art styles, style traits, imitated media, costume design, story settings, hierarchy, layout, styles, typography, iconography, color, motion, design systems, imagery, data viz, dashboards, specialist tools, and QA |
| Software Architecture | Software Craft | [architecture/README.md](architecture/README.md) | 6 | Modular architecture, quality attributes, domain modeling, asynchronous messaging, integration patterns, and caching |
| Software Engineering | Software Craft | [engineering/README.md](engineering/README.md) | 14 | Code craft, review, DX, API/SDK/CLI design, docs, frontend architecture, browser internals, web perf, builds, CI, languages, and compilers |
| Quality Verification | Software Craft | [quality/README.md](quality/README.md) | 6 | Testing, performance testing, adversarial verification, static analysis, deterministic debugging, and formal methods |
| Artificial Intelligence | Software Craft | [ai/README.md](ai/README.md) | 9 | Classical ML, model training, generative media, agent engineering, RAG retrieval, LLM inference, reliability, AI security, and evals |
| Data Systems | Platform Infrastructure | [data/README.md](data/README.md) | 5 | Transactional databases, data engineering, stateful stream processing, analytics modeling, and lexical/vector information retrieval |
| Computing Systems | Platform Infrastructure | [systems/README.md](systems/README.md) | 8 | Operating systems, storage systems, memory management, runtime performance, concurrency, networking, distributed consensus, and local-first sync |
| Operations | Platform Infrastructure | [operations/README.md](operations/README.md) | 7 | Cloud infrastructure, container orchestration, platform engineering, progressive release engineering, site reliability SLOs, observability, and incident management |
| Security | Platform Infrastructure | [security/README.md](security/README.md) | 6 | Threat modeling, defensive security, supply-chain security, security operations, authentication/authorization identity, applied cryptography, and privacy |
| Computer Graphics | Creative Media | [graphics/README.md](graphics/README.md) | 24 | Real-time staging, hardware-era looks, 2D sprites/vectors, 3D PBR/stylized rendering, asset interchange, post-processing, atmospheric rendering, digital humans, hair grooming, work from reference, GPU compute/voxels, graphics scalability, XR stereoscopy, color science, and image processing |
| Visual Arts | Creative Media | [visual-arts/README.md](visual-arts/README.md) | 4 | Pictorial composition, painting, photography, comics, and picture books |
| Performing Arts | Creative Media | [performing-arts/README.md](performing-arts/README.md) | 2 | Theater stages, rehearsal, cue calling, stage light, puppetry, dance notation, movement quality, and group movement |
| Video Production | Creative Media | [video/README.md](video/README.md) | 23 | Screenwriting, series writing, film production, screen formats, rights clearance, directing, screen acting, storyboarding, cinematography, camera movement, production design, stunts, practical effects, virtual production, visual effects, animation production, live production, trailers, video editing, plate preparation, scene-referred compositing, color grading, and adaptive video streaming |
| Audio | Creative Media | [audio/README.md](audio/README.md) | 6 | Sound design, music composition, audio mixing, adaptive interactive audio, 3D spatial acoustics, and real-time audio DSP |
| Game Craft | Creative Media | [games/README.md](games/README.md) | 35 | Core game design, difficulty design, balance, tutorials, social play, genre taxonomy, feel, levels, encounters, narrative, cutscenes, game UI, game shell, accessibility, economy, input, production, studio roles, playtesting, fault testing, law, age ratings, publishing, live operations, engine/continuum physics, game AI, navigation/steering, game tooling, content pipelines, and netcode |
| Game Mechanics | Creative Media | [game-mechanics/README.md](game-mechanics/README.md) | 16 | Action, strategy, tabletop, simulation, and atmospheric genre mechanics across platformers, combat, RPG, roguelikes, cards, puzzles, and stealth |

## Guided Flows

End-to-end 6-stage lifecycle maps (Stages 0–5, with Stage 1 enforcing a cheap throwaway Pre-Vis alignment gate): open [flows/README.md](flows/README.md) to pick a project archetype and load only its matching `flows/<slug>.md` file.

## Presets

Single-session task, audit, and craft bundles across bounded contexts (the `graphics`, `video`, `visual-arts`, `games`, and `game-mechanics` indexes hold their own bundles):

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| UI Visual Polish | `visual-hierarchy`, `typography`, `color-design`, `layout`, `iconography`, `interaction`, `motion`, `ui-states`, `accessibility` | Single-session interface critique, visual hierarchy refinement, iconography, and interaction polish |
| Frontend QA Audit | `visual-qa`, `ui-states`, `interaction`, `accessibility`, `testing`, `debugging`, `runtime-performance` | Diagnosing visual regressions, broken UI states, interaction defects, and browser bottlenecks before release |
| Frontend Performance Sweep | `frontend-architecture`, `browser-internals`, `web-performance`, `visual-qa`, `ui-states`, `accessibility`, `observability` | Auditing Core Web Vitals, hydration cost, rendering layers, layout regressions, and frontend accessibility |
| Interface Copy Review | `ux-writing`, `copywriting`, `information-architecture`, `internationalization`, `ethical-design`, `ui-states` | Tightening product microcopy, empty/error/disabled state copy, conversion messaging, localized strings, and consent clarity |
| Security Threat Review | `security`, `supply-chain-security`, `security-operations`, `ai-security`, `identity`, `cryptography`, `privacy`, `adversarial-testing`, `static-analysis`, `ethical-design` | Threat modeling, supply-chain integrity, detection/incident ops, AI defense, access-control review, cryptographic hygiene, privacy controls, and adversarial testing |
| API Contract Review | `api-design`, `integration-patterns`, `domain-modeling`, `software-architecture`, `software-qualities`, `security`, `identity`, `technical-documentation` | Auditing service boundaries, backward compatibility, error shapes, pagination, and access control |
| Database Tuning Audit | `databases`, `storage-systems`, `caching`, `data-engineering`, `analytics-modeling`, `runtime-performance`, `performance-testing`, `observability`, `reliability` | Diagnosing slow queries, storage durability, isolation anomalies, analytical schema performance, cache stampedes, and online schema migrations |
| Load Readiness Review | `performance-testing`, `runtime-performance`, `reliability`, `observability`, `infrastructure`, `caching` | Modeling realistic load, finding saturation limits, and setting capacity envelopes before launch |
| Distributed Incident Triage | `distributed-systems`, `concurrency`, `networking`, `operating-systems`, `container-orchestration`, `reliability`, `observability`, `incident-management`, `debugging`, `messaging`, `stream-processing`, `security-operations` | Root-causing production outages, kernel/cluster scheduling spikes, stateful stream backpressure, race hazards, and security incidents |
| Internal Platform Review | `platform-engineering`, `developer-experience`, `infrastructure`, `continuous-integration`, `release-engineering`, `technical-documentation` | Auditing paved roads, self-service, standards distribution, and platform adoption |
| AI Eval Calibration | `ai-evals`, `ai-reliability`, `agent-engineering`, `ai-retrieval`, `adversarial-testing`, `observability` | Building golden eval datasets, judge rubrics, agent traces, grounding checks, and adversarial regression gates |
| AI Production Serving | `llm-inference`, `ai-security`, `ai-evals`, `ai-reliability`, `agent-engineering`, `ai-retrieval`, `observability` | Hardening live LLM inference latency, prompt-injection defenses, agent traces, RAG grounding, and eval gates |
| ML Training Pipeline | `classical-ml`, `model-training`, `data-engineering`, `storage-systems`, `operating-systems`, `observability` | Curating training corpora, distributed pretraining, post-training alignment, tabular baselines, storage throughput, and training telemetry |
| Legacy Refactoring Session | `code-craft`, `code-review`, `build-systems`, `testing`, `static-analysis`, `software-architecture`, `release-engineering`, `debugging` | Extracting seams, stabilizing builds, writing characterization tests, and refactoring tangled modules safely |
| Accessibility Compliance Audit | `accessibility`, `color-design`, `forms`, `interaction`, `motion`, `usability`, `ux-writing`, `visual-qa` | Verifying WCAG/ARIA semantics, keyboard focus graphs, contrast polarity, vestibular/flash safety, and form error recovery |
| Creative Pre-Production | `creative-production`, `project-planning`, `art-direction`, `concept-art`, `storyboarding`, `production-design`, `studio-roles` | Aligning pre-production bibles, pre-vis ladders, department turnovers, backlog flow, and lock milestones across film, TV, animation, theater, and games |
