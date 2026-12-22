# Guided Lifecycle Flows

End-to-end 6-stage lifecycle sequences (Stages 0–5) that load only the active stage's precision vocabularies (at most 6 base slices per stage) plus optional stage-scoped modifiers. Stage 1 enforces a cheap throwaway Pre-Vis alignment gate with an explicit kill or loop-back condition before committing production effort.

## Contents

- [Web Application](#web-application)
- [Video Game](#video-game)
- [Brownfield Modernization](#brownfield-modernization)
- [AI Agent System](#ai-agent-system)
- [Video Production](#video-production)
- [Backend Data Platform](#backend-data-platform)
- [Developer Tooling](#developer-tooling)
- [Design System](#design-system)
- [Spatial XR Simulation](#spatial-xr-simulation)

## Web Application

Full-stack interactive web products, SaaS applications, dashboards, and marketplaces moving from opportunity discovery and cheap throwaway wireframes to production reliability.

- **Modifier `AI Features` (Stages 2, 3, 4):** [ai-interaction-design](ux/ai-interaction-design.md), [agent-engineering](ai/agent-engineering.md), [ai-reliability](ai/ai-reliability.md), [ai-evals](ai/ai-evals.md)
- **Modifier `Growth Telemetry` (Stages 0, 5):** [experimentation](product/experimentation.md), [retention-mechanics](product/retention-mechanics.md), [gamification](product/gamification.md), [copywriting](ux/copywriting.md)
- **Modifier `Data Visualizations` (Stages 2, 3):** [data-visualization](design/data-visualization.md), [information-retrieval](data/information-retrieval.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Discovery | Frame user problems, constraints, value hypotheses, and measurable outcomes | Product Manager, UX Researcher | [product-discovery](product/product-discovery.md), [product-requirements](product/product-requirements.md), [domain-modeling](architecture/domain-modeling.md), [ethical-design](ux/ethical-design.md) | Opportunity tree, riskiest assumptions, and scoped non-goals |
| 1. Pre-Vis Prototype | Validate journeys, information structure, and aesthetic tone with cheap throwaway artifacts | Product Designer, UX Architect | [information-architecture](ux/information-architecture.md), [user-flows](ux/user-flows.md), [design-styles](design/design-styles.md), [ux-psychology](ux/ux-psychology.md), [behavioral-design](ux/behavioral-design.md) | Throwaway breadboard, style tile, and clickable flow tested with users (kill or loop back to Stage 0 if core flow fails comprehension) |
| 2. Walking Skeleton | Lock system boundaries, API contracts, storage schemas, and access controls | Software Architect, Backend Engineer | [software-architecture](architecture/software-architecture.md), [api-design](engineering/api-design.md), [databases](data/databases.md), [identity](security/identity.md), [security](security/security.md) | End-to-end thin vertical slice running through real auth, storage, and CI |
| 3. Product Craft | Build responsive interfaces, forms, microcopy, accessibility, and clean application code | Frontend Engineer, UI Designer | [layout](design/layout.md), [interaction](ux/interaction.md), [forms](ux/forms.md), [ui-states](design/ui-states.md), [accessibility](ux/accessibility.md), [ux-writing](ux/ux-writing.md) | Feature-complete vertical slices covering empty, error, loading, and keyboard states |
| 4. Quality Gate | Verify usability, visual fidelity, privacy, localization, and automated regression safety | QA Engineer, Accessibility Auditor | [usability](ux/usability.md), [visual-qa](design/visual-qa.md), [testing](quality/testing.md), [internationalization](ux/internationalization.md), [privacy](security/privacy.md) | Passing automated test matrix, visual diffs, WCAG checks, and zero blocker usability defects |
| 5. Release Operations | Ship progressively with telemetry, error budgets, and safe rollback controls | Site Reliability Engineer, Release Lead | [release-engineering](operations/release-engineering.md), [observability](operations/observability.md), [reliability](operations/reliability.md), [infrastructure](operations/infrastructure.md), [runtime-performance](systems/runtime-performance.md) | Canary rollout green against SLO error budgets with verified rollback runbook |

## Video Game

Interactive games across genres and dimensions, progressing from paper rules and throwaway greybox feel tests through vertical slice, production, certification, and live operations.

- **Modifier `2D Pipeline` (Stages 2, 3, 4):** [2d-rendering](graphics/2d-rendering.md), [pixel-art](graphics/pixel-art.md), [tilemaps](graphics/tilemaps.md), [2d-animation](graphics/2d-animation.md)
- **Modifier `3D Pipeline` (Stages 2, 3, 4):** [realtime-rendering](graphics/realtime-rendering.md), [3d-asset-pipeline](graphics/3d-asset-pipeline.md), [character-animation](graphics/character-animation.md), [pbr-materials](graphics/pbr-materials.md), [stylized-rendering](graphics/stylized-rendering.md), [light-transport](graphics/light-transport.md)
- **Modifier `Multiplayer` (Stages 2, 3, 4):** [multiplayer-design](games/multiplayer-design.md), [multiplayer-netcode](games/multiplayer-netcode.md)
- **Modifier `Action Mechanics` (Stages 1, 2, 3):** [platformer-mechanics](game-mechanics/platformer-mechanics.md), [melee-combat](game-mechanics/melee-combat.md), [fighting-mechanics](game-mechanics/fighting-mechanics.md), [shooter-mechanics](game-mechanics/shooter-mechanics.md), [rhythm-mechanics](game-mechanics/rhythm-mechanics.md)
- **Modifier `Strategy Mechanics` (Stages 1, 2, 3):** [rpg-systems](game-mechanics/rpg-systems.md), [roguelike-mechanics](game-mechanics/roguelike-mechanics.md), [strategy-mechanics](game-mechanics/strategy-mechanics.md), [tactics-mechanics](game-mechanics/tactics-mechanics.md), [card-mechanics](game-mechanics/card-mechanics.md)
- **Modifier `Simulation Mechanics` (Stages 1, 2, 3):** [simulation-systems](game-mechanics/simulation-systems.md), [racing-mechanics](game-mechanics/racing-mechanics.md), [procedural-generation](games/procedural-generation.md)
- **Modifier `Atmospheric Mechanics` (Stages 1, 2, 3):** [puzzle-mechanics](game-mechanics/puzzle-mechanics.md), [stealth-mechanics](game-mechanics/stealth-mechanics.md), [horror-mechanics](game-mechanics/horror-mechanics.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Concept Pillars | Define core loop, fantasy pillars, economy scope, and production constraints | Game Designer, Producer | [game-design](games/game-design.md), [game-production](games/game-production.md), [narrative-design](games/narrative-design.md), [game-economy](games/game-economy.md) | One-page design pillars, target playtime budget, and paper loop validation |
| 1. Greybox Pre-Vis | Prove the core 30-second movement, input, and combat feel cheaply using throwaway art | Gameplay Programmer, Level Designer | [game-feel](games/game-feel.md), [game-input](games/game-input.md), [level-design](games/level-design.md), [game-cameras](graphics/game-cameras.md) | Playable greybox proving core loop fun (kill or loop back to Stage 0 before producing final assets) |
| 2. Vertical Slice | Lock simulation architecture, math conventions, physics, AI, and HUD ergonomics | Engine Architect, Gameplay Lead | [game-architecture](games/game-architecture.md), [game-math](games/game-math.md), [game-physics](games/game-physics.md), [game-ai](games/game-ai.md), [game-ui](games/game-ui.md) | Representative 10-minute playable vertical slice hitting target frame budget |
| 3. Full Production | Scale levels, visual effects, interactive audio, and accessibility across all content | Technical Artist, Audio Designer, Gameplay Engineer | [game-vfx](graphics/game-vfx.md), [interactive-audio](audio/interactive-audio.md), [spatial-audio](audio/spatial-audio.md), [game-accessibility](games/game-accessibility.md), [level-design](games/level-design.md) | Content-complete build passing asset budgets, audio loudness targets, and input remapping |
| 4. Playtest Certification | Execute blind playtests, soak stability runs, frame profiling, and platform cert checks | QA Lead, Performance Engineer | [game-production](games/game-production.md), [runtime-performance](systems/runtime-performance.md), [testing](quality/testing.md), [debugging](quality/debugging.md), [internationalization](ux/internationalization.md) | Zero crash or progression blockers across blind playtests and target-hardware soak runs |
| 5. Launch Live Ops | Deliver delta patches, save-compatible updates, telemetry balance tuning, and incident response | Live Operations Engineer, Economy Designer | [release-engineering](operations/release-engineering.md), [observability](operations/observability.md), [game-economy](games/game-economy.md), [game-architecture](games/game-architecture.md) | Save-migration safety verified, patch pipeline green, and live balance telemetry active |

## Brownfield Modernization

Safely evolving inherited monoliths, legacy APIs, and production databases by pinning existing behavior first, cutting low-risk seams, and strangling old paths incrementally.

- **Modifier `Data Migration` (Stages 2, 3, 5):** [databases](data/databases.md), [data-engineering](data/data-engineering.md), [caching](architecture/caching.md), [messaging](architecture/messaging.md)
- **Modifier `Security Hardening` (Stages 0, 3, 4):** [security](security/security.md), [identity](security/identity.md), [cryptography](security/cryptography.md), [privacy](security/privacy.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Forensic Mapping | Map live production traffic, change hotspots, implicit contracts, and failure blast radius | Staff Engineer, Architect | [software-architecture](architecture/software-architecture.md), [software-qualities](architecture/software-qualities.md), [observability](operations/observability.md), [debugging](quality/debugging.md) | Dependency graph, hot-path telemetry baseline, and prioritized risk register |
| 1. Seam Pre-Vis | Pin current behavior with characterization tests and run a throwaway strangler spike on one bounded seam | Lead Refactoring Engineer, QA Engineer | [testing](quality/testing.md), [code-craft](engineering/code-craft.md), [domain-modeling](architecture/domain-modeling.md), [static-analysis](quality/static-analysis.md) | Green golden-master characterization suite and throwaway seam spike (halt or re-scope to Stage 0 if invariants cannot be pinned) |
| 2. Target Contracts | Define strangler facades, backward-compatible APIs, and dual-write migration boundaries | Architect, Backend Lead | [api-design](engineering/api-design.md), [software-architecture](architecture/software-architecture.md), [databases](data/databases.md), [messaging](architecture/messaging.md) | Versioned interface contracts, compatibility matrix, and reversible migration ADR |
| 3. Incremental Cutover | Refactor behind feature flags in small reviewable slices with automated static gates | Feature Engineer, Reviewer | [code-craft](engineering/code-craft.md), [code-review](engineering/code-review.md), [continuous-integration](engineering/continuous-integration.md), [static-analysis](quality/static-analysis.md) | Parity-verified slices passing CI ratchets with zero unflagged behavior regressions |
| 4. Shadow Verification | Validate parity under production-like load using shadow traffic, adversarial inputs, and latency profiling | Reliability Engineer, QA Engineer | [adversarial-testing](quality/adversarial-testing.md), [runtime-performance](systems/runtime-performance.md), [reliability](operations/reliability.md), [observability](operations/observability.md) | Zero parity diffs under shadow load and p99 latency within baseline budget |
| 5. Sunset Evolution | Cut traffic over progressively, decommission legacy paths, and lock maintainability docs | Release Engineer, Tech Lead | [release-engineering](operations/release-engineering.md), [infrastructure](operations/infrastructure.md), [technical-documentation](engineering/technical-documentation.md), [reliability](operations/reliability.md) | Legacy traffic drained to zero, dead code removed, and updated runbooks published |

## AI Agent System

Evaluation-driven LLM agents, retrieval-augmented assistants, and tool-using workflows engineered with strict tool contracts, runtime guardrails, and human-in-the-loop transparency.

- **Modifier `Hybrid RAG` (Stages 1, 2, 3):** [ai-retrieval](ai/ai-retrieval.md), [information-retrieval](data/information-retrieval.md), [databases](data/databases.md), [data-engineering](data/data-engineering.md)
- **Modifier `Interactive Assistant UI` (Stages 1, 3, 4):** [ai-interaction-design](ux/ai-interaction-design.md), [ui-states](design/ui-states.md), [ux-writing](ux/ux-writing.md), [accessibility](ux/accessibility.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Task Framing | Specify agent scope, failure tolerance, safety boundaries, and gold-standard evaluation criteria | AI Product Lead, AI Engineer | [product-discovery](product/product-discovery.md), [product-requirements](product/product-requirements.md), [ai-evals](ai/ai-evals.md), [ethical-design](ux/ethical-design.md) | Failure-mode taxonomy, task success rubric, and initial 30-case golden eval dataset |
| 1. Prompt Pre-Vis | Run throwaway prompt and mock-tool traces against real failure cases before building orchestration | Applied AI Engineer, Domain Expert | [agent-engineering](ai/agent-engineering.md), [ai-evals](ai/ai-evals.md), [ai-interaction-design](ux/ai-interaction-design.md), [ai-reliability](ai/ai-reliability.md) | Scored trace review on real inputs (kill or loop back to Stage 0 if baseline accuracy or unit economics fail) |
| 2. Tool Contracts | Lock typed tool schemas, retrieval indices, sandboxing, identity scopes, and budget caps | AI Systems Architect, Security Engineer | [agent-engineering](ai/agent-engineering.md), [api-design](engineering/api-design.md), [ai-retrieval](ai/ai-retrieval.md), [security](security/security.md), [identity](security/identity.md) | Deterministic tool schemas, least-privilege sandbox, and latency/token budget envelope |
| 3. Guarded Runtime | Implement orchestration loops, structured outputs, fallback routing, and privacy controls | AI Engineer, Backend Engineer | [ai-reliability](ai/ai-reliability.md), [agent-engineering](ai/agent-engineering.md), [concurrency](systems/concurrency.md), [privacy](security/privacy.md), [code-craft](engineering/code-craft.md) | End-to-end execution passing schema validation, retry bounds, and PII redaction checks |
| 4. Red-Team Evals | Execute calibrated offline eval suites, adversarial prompt-injection tests, and error analysis | Eval Engineer, Security Tester | [ai-evals](ai/ai-evals.md), [adversarial-testing](quality/adversarial-testing.md), [testing](quality/testing.md), [security](security/security.md) | Regression gates green across golden and adversarial suites with calibrated judge agreement |
| 5. Drift Operations | Monitor live traces, feedback signals, cost spikes, and prompt/model version regressions | AI Ops Engineer, SRE | [observability](operations/observability.md), [reliability](operations/reliability.md), [release-engineering](operations/release-engineering.md), [experimentation](product/experimentation.md) | Online trace grading, automated drift alerts, and one-click prompt/model rollback verified |

## Video Production

Linear visual storytelling, motion graphics, color-managed mastering, spatial sound design, and adaptive streaming delivery pipelines.

- **Modifier `3D CGI Pipeline` (Stages 2, 3):** [3d-asset-pipeline](graphics/3d-asset-pipeline.md), [character-animation](graphics/character-animation.md), [light-transport](graphics/light-transport.md), [pbr-materials](graphics/pbr-materials.md), [game-vfx](graphics/game-vfx.md)
- **Modifier `2D Motion Pipeline` (Stages 2, 3):** [2d-animation](graphics/2d-animation.md), [2d-rendering](graphics/2d-rendering.md), [motion](design/motion.md), [typography](design/typography.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Editorial Brief | Establish story arc, audience framing, target delivery specs, and visual tone constraints | Director, Producer | [narrative-design](games/narrative-design.md), [design-styles](design/design-styles.md), [color-design](design/color-design.md), [copywriting](ux/copywriting.md) | Locked creative brief, aspect/HDR delivery spec, and script beat outline |
| 1. Animatic Pre-Vis | Validate camera framing, visual hierarchy, and rough timing with cheap throwaway boards or animatics | Storyboard Artist, Director | [game-cameras](graphics/game-cameras.md), [visual-hierarchy](design/visual-hierarchy.md), [motion](design/motion.md), [2d-animation](graphics/2d-animation.md) | Timed rough animatic with scratch audio (cut or loop back to Stage 0 before locking animation or rendering) |
| 2. Lookdev Pipeline | Lock color management transforms, imaging codecs, spatial audio beds, and rendering budgets | Lookdev Lead, Audio Lead | [color-science](graphics/color-science.md), [image-processing](graphics/image-processing.md), [audio-dsp](audio/audio-dsp.md), [video-streaming](video/video-streaming.md) | Calibrated color view transform, mezzanine codec spec, and reference lookdev frame |
| 3. Mastering Craft | Execute final visual compositing, color processing, synchronized audio DSP, and graphic overlays | Compositor, Sound Engineer | [image-processing](graphics/image-processing.md), [color-science](graphics/color-science.md), [audio-dsp](audio/audio-dsp.md), [spatial-audio](audio/spatial-audio.md) | Mastered picture and loudness-normalized audio stems synced to reference clock |
| 4. Mastering QC | Audit color gamut compliance, caption accessibility, visual artifacts, and A/V synchronization | Finishing Editor, QC Specialist | [visual-qa](design/visual-qa.md), [accessibility](ux/accessibility.md), [internationalization](ux/internationalization.md), [video-streaming](video/video-streaming.md) | Zero gamut/loudness violations, verified captions/subtitles, and locked A/V sync across devices |
| 5. Streaming Delivery | Package ABR ladders, CDN distribution, low-latency transport, and playback telemetry | Streaming Engineer, SRE | [video-streaming](video/video-streaming.md), [networking](systems/networking.md), [infrastructure](operations/infrastructure.md), [observability](operations/observability.md), [runtime-performance](systems/runtime-performance.md) | ABR ladder live across target bitrates with rebuffer rate and startup latency within SLO |

## Backend Data Platform

High-throughput distributed APIs, transactional databases, event-driven streaming pipelines, and search platforms engineered for consistency, security, and operational resilience.

- **Modifier `Search Platform` (Stages 2, 3, 4):** [information-retrieval](data/information-retrieval.md), [caching](architecture/caching.md), [data-visualization](design/data-visualization.md)
- **Modifier `High-Assurance Rigor` (Stages 1, 2, 4):** [formal-methods](quality/formal-methods.md), [cryptography](security/cryptography.md), [adversarial-testing](quality/adversarial-testing.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Capacity Framing | Define domain boundaries, consistency/latency SLAs, throughput targets, and compliance constraints | Principal Architect, Data Lead | [domain-modeling](architecture/domain-modeling.md), [software-qualities](architecture/software-qualities.md), [product-requirements](product/product-requirements.md), [privacy](security/privacy.md) | Signed-off SLA envelope, data-retention contract, and bounded-context map |
| 1. Protocol Pre-Vis | Stress-test riskiest consistency, partition, or schema assumptions with a throwaway prototype or model check | Distributed Systems Engineer, Architect | [distributed-systems](systems/distributed-systems.md), [formal-methods](quality/formal-methods.md), [databases](data/databases.md), [messaging](architecture/messaging.md) | Throwaway benchmark or model-checked invariant proof (loop back to Stage 0 if SLA is infeasible) |
| 2. Data Architecture | Lock storage engines, partitioning keys, event schemas, API contracts, and caching topology | Staff Backend Engineer, Data Architect | [software-architecture](architecture/software-architecture.md), [databases](data/databases.md), [data-engineering](data/data-engineering.md), [api-design](engineering/api-design.md), [caching](architecture/caching.md) | Reviewed schema/contract RFC, partition plan, and backpressure strategy |
| 3. Engine Implementation | Build concurrent services, stream consumers, networking layers, and zero-trust controls | Backend Engineer, Security Engineer | [concurrency](systems/concurrency.md), [networking](systems/networking.md), [messaging](architecture/messaging.md), [security](security/security.md), [identity](security/identity.md), [code-craft](engineering/code-craft.md) | Production services with idempotent handlers, TLS/auth enforcement, and clean code review |
| 4. Fault Verification | Run fault-injection chaos tests, deterministic simulation, load profiling, and static security gates | Reliability Engineer, QA Engineer | [adversarial-testing](quality/adversarial-testing.md), [testing](quality/testing.md), [static-analysis](quality/static-analysis.md), [runtime-performance](systems/runtime-performance.md), [debugging](quality/debugging.md) | Zero data loss across partition/crash injection and p99 latency within budget |
| 5. Fleet Operations | Automate IaC rollouts, zero-downtime migrations, SLO alerting, and disaster recovery drills | Platform Engineer, SRE | [infrastructure](operations/infrastructure.md), [reliability](operations/reliability.md), [observability](operations/observability.md), [release-engineering](operations/release-engineering.md) | Multi-region failover drill passed, cardinality-safe dashboards live, and automated rollback active |

## Developer Tooling

CLIs, client SDKs, developer frameworks, compilers, and open-source libraries designed for fast onboarding, crisp diagnostics, and rock-solid backward compatibility.

- **Modifier `Language Compiler` (Stages 1, 2, 3, 4):** [programming-languages](engineering/programming-languages.md), [compilers](engineering/compilers.md), [formal-methods](quality/formal-methods.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Ergonomics Framing | Identify developer workflows, integration friction, compatibility guarantees, and adoption goals | DevTools PM, Staff Engineer | [developer-experience](engineering/developer-experience.md), [product-discovery](product/product-discovery.md), [software-qualities](architecture/software-qualities.md), [technical-documentation](engineering/technical-documentation.md) | README-driven design doc, compatibility promise, and target time-to-first-success |
| 1. Surface Pre-Vis | Test raw command syntax, SDK types, and error messages with throwaway stubs before implementing internals | API/CLI Designer, DX Engineer | [cli-design](engineering/cli-design.md), [sdk-design](engineering/sdk-design.md), [api-design](engineering/api-design.md), [ux-writing](ux/ux-writing.md), [usability](ux/usability.md) | Unimplemented CLI/SDK interface walkthrough tested with target developers (discard or loop back to Stage 0 if ergonomics confuse users) |
| 2. Core Architecture | Lock public type contracts, plugin boundaries, parsing/IR invariants, and diagnostic formatting | Core Engineer, Architect | [software-architecture](architecture/software-architecture.md), [programming-languages](engineering/programming-languages.md), [sdk-design](engineering/sdk-design.md), [code-craft](engineering/code-craft.md) | Frozen v1 public API surface and minimal working end-to-end execution path |
| 3. Craft Documentation | Implement core ergonomics, clean internals, reference guides, and Diataxis tutorials | Library Engineer, Technical Writer | [code-craft](engineering/code-craft.md), [code-review](engineering/code-review.md), [technical-documentation](engineering/technical-documentation.md), [developer-experience](engineering/developer-experience.md), [cli-design](engineering/cli-design.md) | Feature-complete commands/APIs paired with runnable examples and actionable error diagnostics |
| 4. Verification Hardening | Harden with fuzzing, cross-platform hermetic CI, static analysis, and runtime profiling | QA Engineer, Build Engineer | [testing](quality/testing.md), [adversarial-testing](quality/adversarial-testing.md), [static-analysis](quality/static-analysis.md), [continuous-integration](engineering/continuous-integration.md), [runtime-performance](systems/runtime-performance.md) | Hermetic cross-platform CI matrix green with fuzz/property coverage and zero regressions |
| 5. SemVer Publishing | Publish signed artifacts, migration codemods, deprecation notices, and LTS support policies | Release Maintainer, Security Lead | [release-engineering](operations/release-engineering.md), [security](security/security.md), [technical-documentation](engineering/technical-documentation.md), [continuous-integration](engineering/continuous-integration.md) | Signed release published with provenance attestation, changelog, and upgrade guide |

## Design System

Multi-product design tokens, accessible component libraries, editorial visual languages, and brownfield governance built for perceptual consistency and low adoption friction.

- **Modifier `Data Viz Kit` (Stages 2, 3, 4):** [data-visualization](design/data-visualization.md), [color-science](graphics/color-science.md)
- **Modifier `Editorial Content` (Stages 0, 1, 3):** [copywriting](ux/copywriting.md), [information-architecture](ux/information-architecture.md), [internationalization](ux/internationalization.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. System Audit | Inventory existing UI divergence, brand constraints, accessibility gaps, and consumer teams | Design Systems Lead, UX Architect | [design-systems](design/design-systems.md), [product-discovery](product/product-discovery.md), [accessibility](ux/accessibility.md), [information-architecture](ux/information-architecture.md) | Component divergence audit, adoption goals, and brownfield governance charter |
| 1. Token Pre-Vis | Stress-test color polarity, type scale, spacing density, and aesthetic tone on throwaway element collages | Visual Designer, Brand Lead | [design-styles](design/design-styles.md), [color-design](design/color-design.md), [typography](design/typography.md), [visual-hierarchy](design/visual-hierarchy.md), [layout](design/layout.md) | Light/dark style tile passing APCA/WCAG contrast across real dense screens (revise or loop back to Stage 0 before coding primitives) |
| 2. Primitive APIs | Lock semantic token architecture, headless interaction contracts, state matrices, and motion curves | Design Engineer, Accessibility Engineer | [design-systems](design/design-systems.md), [interaction](ux/interaction.md), [ui-states](design/ui-states.md), [motion](design/motion.md), [accessibility](ux/accessibility.md) | Semantic token schema and 5 foundational accessible primitives with keyboard/ARIA parity |
| 3. Component Library | Build forms, navigation, microcopy guidelines, and consumer-friendly developer ergonomics | Design Engineer, Content Designer | [forms](ux/forms.md), [ux-writing](ux/ux-writing.md), [developer-experience](engineering/developer-experience.md), [sdk-design](engineering/sdk-design.md), [technical-documentation](engineering/technical-documentation.md) | Documented component catalog with live playgrounds, slot composition, and usage guidance |
| 4. Visual Regression | Gate every token and component against deterministic visual diffs, extreme text, and i18n expansion | QA Engineer, Design Engineer | [visual-qa](design/visual-qa.md), [testing](quality/testing.md), [internationalization](ux/internationalization.md), [usability](ux/usability.md), [continuous-integration](engineering/continuous-integration.md) | Automated viewport/theme/RTL visual regression suite green across all component states |
| 5. Adoption Governance | Ship versioned packages, codemods, migration guides, and component usage telemetry | Systems Maintainer, Release Engineer | [release-engineering](operations/release-engineering.md), [technical-documentation](engineering/technical-documentation.md), [code-review](engineering/code-review.md), [observability](operations/observability.md) | SemVer package published, adoption telemetry live, and deprecation path active for consumers |

## Spatial XR Simulation

Stereoscopic VR, MR, and interactive 3D spatial simulations where vestibular comfort, locked stereo frame budgets, spatial acoustics, and diegetic ergonomics govern every decision.

- **Modifier `Shared Multi-User` (Stages 2, 3, 4):** [multiplayer-design](games/multiplayer-design.md), [multiplayer-netcode](games/multiplayer-netcode.md), [networking](systems/networking.md)
- **Modifier `Stylized Aesthetic` (Stages 1, 3):** [stylized-rendering](graphics/stylized-rendering.md), [design-styles](design/design-styles.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Spatial Framing | Define physical space constraints, locomotion model, target headset refresh rate, and safety limits | Spatial Designer, Technical Lead | [product-requirements](product/product-requirements.md), [xr-rendering](graphics/xr-rendering.md), [game-accessibility](games/game-accessibility.md), [ethical-design](ux/ethical-design.md) | Target headset spec (90–120 Hz budget), comfort boundary rules, and interaction envelope |
| 1. Comfort Pre-Vis | Test scale, horizon stability, stereo depth, and spatial audio cues in a throwaway untextured room | XR Prototype Engineer, UX Designer | [xr-rendering](graphics/xr-rendering.md), [game-cameras](graphics/game-cameras.md), [spatial-audio](audio/spatial-audio.md), [game-input](games/game-input.md), [game-math](games/game-math.md) | On-headset greybox passing zero-nausea comfort and scale checks (kill or loop back to Stage 0 if motion discomfort appears) |
| 2. Engine Pipeline | Lock stereo rendering pipeline, asset/LOD budgets, rigid-body physics, and real-time concurrency | Graphics Engineer, Simulation Architect | [realtime-rendering](graphics/realtime-rendering.md), [game-architecture](games/game-architecture.md), [game-physics](games/game-physics.md), [3d-asset-pipeline](graphics/3d-asset-pipeline.md), [concurrency](systems/concurrency.md) | Locked dual-eye frame graph with reprojection headroom and deterministic physics loop |
| 3. Diegetic Presence | Craft PBR lighting, spatial UI, acoustic propagation, VFX, and character/hand animation | Technical Artist, Audio Engineer | [pbr-materials](graphics/pbr-materials.md), [light-transport](graphics/light-transport.md), [character-animation](graphics/character-animation.md), [game-ui](games/game-ui.md), [game-vfx](graphics/game-vfx.md), [audio-dsp](audio/audio-dsp.md) | Full-presence scene meeting draw-call, overdraw, and binaural spatialization budgets |
| 4. Ergonomic Profiling | Profile frame pacing, thermal throttling, color accuracy, accessibility assists, and edge crashes | Performance Engineer, QA Specialist | [runtime-performance](systems/runtime-performance.md), [color-science](graphics/color-science.md), [accessibility](ux/accessibility.md), [testing](quality/testing.md), [debugging](quality/debugging.md) | Zero dropped frames under thermal soak, verified comfort vignettes, and passing input checks |
| 5. Fleet Rollout | Manage headset binary distribution, device telemetry, crash diagnostics, and field updates | Release Engineer, SRE | [release-engineering](operations/release-engineering.md), [observability](operations/observability.md), [infrastructure](operations/infrastructure.md), [security](security/security.md) | Signed device build deployed with frame-time telemetry and staged rollback verified |
