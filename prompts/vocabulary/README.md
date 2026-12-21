# Domain Vocabulary Index

Single-concern domain term lists organized by discipline. Open this index first and load only the atomic file(s) matching the active task.

## Contents

- [Usage and Framing](#usage-and-framing)
- [Domain Index](#domain-index)
- [Presets](#presets)

## Usage and Framing

- **Precision hooks, not checklists:** Use each term list to sharpen diagnosis, design vocabulary, and critique—apply only concepts that solve a real constraint at the task's scale and criticality.
- **Brownfield alignment by default:** On existing codebases, follow established design systems, architectures, and local ubiquitous-language glossaries first, qualifying universal craft terms whenever they collide with local domain nouns.
- **Greenfield and approved migrations:** Apply relevant domain concepts proactively from first principles without adding unnecessary ceremony or inhibiting progress.
- **Evidence-grounded status-quo challenge:** Proactively challenge established patterns whenever aggregated evidence (live codebase state, measured friction or metrics, and authoritative consensus) proves a materially better alternative outweighs migration cost.
- **Path resolution:** Resolve files relative to this index: `prompts/vocabulary/<slug>.md` locally or `<PROMPTS_BASE_URL>/vocabulary/<slug>.md` when fetching remotely.

## Domain Index

### Visual Design and UI

| Title | File | When to Load |
| :--- | :--- | :--- |
| Visual Hierarchy | [visual-hierarchy.md](visual-hierarchy.md) | Focal points, Gestalt grouping, visual weight, scanning patterns, and figure-ground separation |
| Typography | [typography.md](typography.md) | Type scales, measure, rhythm, legibility, font pairing, optical sizing, and typographic polish |
| Color Design | [color-design.md](color-design.md) | UI color harmony, semantic palettes, APCA/WCAG contrast, theming, and light/dark polarity |
| Layout | [layout.md](layout.md) | Grids, spatial rhythm, alignment, responsive breakpoints, container ergonomics, and density |
| Design Styles | [design-styles.md](design-styles.md) | Aesthetic directions, surface treatments, elevation, materiality, and visual tone |
| Data Visualization | [data-visualization.md](data-visualization.md) | Chart selection, visual encodings, scales, annotations, small multiples, and perceptual clarity |
| Interaction | [interaction.md](interaction.md) | Affordances, feedback loops, direct manipulation, pointer/touch ergonomics, and responsiveness |
| Motion | [motion.md](motion.md) | Choreography, physics-based easing, spatial continuity, micro-interactions, and reduced motion |
| UI States | [ui-states.md](ui-states.md) | Loading, empty, error, partial, optimistic, disabled, focus, overflow, and edge-case matrices |
| AI Interaction Design | [ai-interaction-design.md](ai-interaction-design.md) | Generative UI, streaming affordances, confidence cues, human-in-the-loop review, and fallbacks |

### UX, Content, and Product

| Title | File | When to Load |
| :--- | :--- | :--- |
| UX Psychology | [ux-psychology.md](ux-psychology.md) | Cognitive load, mental models, perceptual laws, decision friction, and attention economics |
| Usability | [usability.md](usability.md) | Heuristics, error prevention, learnability, task efficiency, and diagnostic evaluation |
| User Flows | [user-flows.md](user-flows.md) | Journeys, onboarding, multi-step funnels, branching paths, recovery, and completion mechanics |
| Forms | [forms.md](forms.md) | Input ergonomics, inline validation, progressive disclosure, masks, defaults, and submission states |
| Information Architecture | [information-architecture.md](information-architecture.md) | Navigation, wayfinding, taxonomies, hierarchy, faceted browsing, and findability UX |
| UX Writing | [ux-writing.md](ux-writing.md) | UI microcopy, labels, empty-state guidance, actionable error messages, and voice/tone |
| Copywriting | [copywriting.md](copywriting.md) | Value propositions, persuasive framing, conversion messaging, clarity, and classical rhetoric |
| Behavioral Design | [behavioral-design.md](behavioral-design.md) | Motivation-ability-prompt models, habit formation, choice architecture, and friction tuning |
| Gamification | [gamification.md](gamification.md) | Progression loops, mastery, milestones, feedback rewards, streaks, and virtual economies |
| Accessibility | [accessibility.md](accessibility.md) | POUR/WCAG compliance, keyboard navigation, focus management, assistive tech, and semantics |
| Internationalization | [internationalization.md](internationalization.md) | Localization, RTL mirroring, text expansion, locale formatting, pluralization, and scripts |
| Ethical Design | [ethical-design.md](ethical-design.md) | Deceptive/dark pattern detection and rejection, consent clarity, and calm technology |
| Design Systems | [design-systems.md](design-systems.md) | Design tokens, component APIs, composition, theming architecture, and brownfield governance |
| Visual QA | [visual-qa.md](visual-qa.md) | Deterministic UI capture, viewport/theme/extreme-data matrices, and visual regression review |
| Product Discovery | [product-discovery.md](product-discovery.md) | Problem framing, user research, opportunity trees, assumption testing, and value validation |
| Product Requirements | [product-requirements.md](product-requirements.md) | Scoping, PRDs, functional/non-functional contracts, acceptance criteria, and risk tradeoffs |
| Experimentation | [experimentation.md](experimentation.md) | Hypothesis design, A/B testing, guardrail metrics, statistical power, and rollout analysis |
| Retention Mechanics | [retention-mechanics.md](retention-mechanics.md) | Activation loops, lifecycle messaging, notification hygiene, paywalls, and win-back flows |

### DX, SDLC, and Verification

| Title | File | When to Load |
| :--- | :--- | :--- |
| API Design | [api-design.md](api-design.md) | Protocol contracts, pagination, idempotency, versioning, error shapes, and backward compatibility |
| SDK Design | [sdk-design.md](sdk-design.md) | Client library ergonomics, strong typing, retries, auth hooks, and idiomatic language surfaces |
| CLI Design | [cli-design.md](cli-design.md) | Flags, subcommands, exit codes, piping, machine/human output, help text, and interactivity |
| Developer Experience | [developer-experience.md](developer-experience.md) | Onboarding speed, diagnostics, local feedback loops, error ergonomics, and discoverability |
| Technical Documentation | [technical-documentation.md](technical-documentation.md) | Diataxis structure, RFCs/ADRs, API references, controlled technical prose, and maintainability |
| Code Craft | [code-craft.md](code-craft.md) | Code smells, refactoring catalogs, legacy seams, naming clarity, and local maintainability |
| Code Review | [code-review.md](code-review.md) | Defect-focused critique, change sizing, risk-based inspection, and constructive review hygiene |
| Debugging | [debugging.md](debugging.md) | Root-cause isolation, deterministic reproduction, bisection, hypothesis testing, and diagnostics |
| Continuous Integration | [continuous-integration.md](continuous-integration.md) | Build pipelines, caching, affected-only runs, flake management, and hermetic execution |
| Release Engineering | [release-engineering.md](release-engineering.md) | Progressive delivery, versioning, artifacts, provenance, migrations, and safe rollbacks |
| Testing | [testing.md](testing.md) | TDD, test doubles, behavioral/contract/integration coverage, oracles, and hermetic fixtures |
| Adversarial Testing | [adversarial-testing.md](adversarial-testing.md) | Fuzzing, property-based testing, mutation testing, fault injection, and simulation testing |
| Static Analysis | [static-analysis.md](static-analysis.md) | Abstract interpretation, dataflow/taint analysis, linters, sanitizers, and SAST/SCA gates |
| Formal Methods | [formal-methods.md](formal-methods.md) | Design by contract, model checking, temporal logic, SMT solvers, and invariant proofs |

### AI and Language Theory

| Title | File | When to Load |
| :--- | :--- | :--- |
| Agent Engineering | [agent-engineering.md](agent-engineering.md) | Tool contracts, context budgets, orchestration, memory boundaries, and multi-agent loops |
| AI Evals | [ai-evals.md](ai-evals.md) | Error analysis, datasets, rubric/judge calibration, trace grading, and regression gates |
| AI Retrieval | [ai-retrieval.md](ai-retrieval.md) | RAG chunking, hybrid retrieval, query transformation, reranking, and grounding faithfulness |
| AI Reliability | [ai-reliability.md](ai-reliability.md) | Guardrails, structured outputs, latency/cost budgets, fallback routing, and safety bounds |
| Compilers | [compilers.md](compilers.md) | Parsing, IRs, SSA, optimization passes, register allocation, code generation, and JITs |
| Programming Languages | [programming-languages.md](programming-languages.md) | Type systems, algebraic effects, ownership/linearity, inference, and formal semantics |

### Architecture and Data

| Title | File | When to Load |
| :--- | :--- | :--- |
| Software Architecture | [software-architecture.md](software-architecture.md) | Modular boundaries, architectural styles, coupling/cohesion, and brownfield modernization |
| Software Qualities | [software-qualities.md](software-qualities.md) | Runtime and evolution `-ilities`, non-functional quality attributes, and foundational engineering laws |
| Domain Modeling | [domain-modeling.md](domain-modeling.md) | Bounded contexts, ubiquitous language, aggregates, value objects, invariants, and events |
| Distributed Systems | [distributed-systems.md](distributed-systems.md) | Consensus, replication, consistency models, partitioning, clocks, and failure modes |
| Messaging | [messaging.md](messaging.md) | Queues, event streams, delivery semantics, outbox/inbox, sagas, backpressure, and dead-lettering |
| Databases | [databases.md](databases.md) | Storage engines, indexing, transactions, isolation levels, query plans, and schema evolution |
| Caching | [caching.md](caching.md) | Cache topologies, eviction, invalidation, stampede prevention, coherence, and TTL strategies |
| Data Engineering | [data-engineering.md](data-engineering.md) | Batch/stream pipelines, lakehouse formats, data contracts, lineage, and quality checks |
| Information Retrieval | [information-retrieval.md](information-retrieval.md) | Inverted indexes, lexical/vector ranking, ANN search, recall/precision, and evaluation metrics |

### Systems, Security, and Operations

| Title | File | When to Load |
| :--- | :--- | :--- |
| Concurrency | [concurrency.md](concurrency.md) | Synchronization, lock-free structures, async runtimes, structured concurrency, and race hazards |
| Runtime Performance | [runtime-performance.md](runtime-performance.md) | Profiling, memory hierarchy, CPU/GC behavior, latency laws, and throughput optimization |
| Networking | [networking.md](networking.md) | Transport protocols, TLS, congestion control, DNS, proxying, load balancing, and wire efficiency |
| Security | [security.md](security.md) | Threat modeling, trust boundaries, vulnerability classes, sandboxing, and supply-chain defense |
| Identity | [identity.md](identity.md) | Authentication, authorization models, session/token lifecycles, federation, and least privilege |
| Cryptography | [cryptography.md](cryptography.md) | AEAD, key management, signatures, hashing, password storage, and protocol hygiene |
| Privacy | [privacy.md](privacy.md) | Data minimization, anonymization, consent, retention lifecycles, and regulatory controls |
| Reliability | [reliability.md](reliability.md) | SLOs, error budgets, fault tolerance, graceful degradation, disaster recovery, and incident ops |
| Observability | [observability.md](observability.md) | Structured logs, metrics, distributed tracing, cardinality control, and actionable alerting |
| Infrastructure | [infrastructure.md](infrastructure.md) | IaC, containers, scheduling, networking fabrics, capacity planning, and cloud cost efficiency |

### Games and Simulation

| Title | File | When to Load |
| :--- | :--- | :--- |
| Game Design | [game-design.md](game-design.md) | Core loops, progression, pacing, balance, economy design, level flow, and player agency |
| Game Feel | [game-feel.md](game-feel.md) | Input buffering, coyote time, hitstop, camera motion, juice, and tactile responsiveness |
| Character Animation | [character-animation.md](character-animation.md) | Rigging, blend trees, inverse kinematics, root motion, motion matching, and state machines |
| Game AI | [game-ai.md](game-ai.md) | Pathfinding, navigation meshes, behavior trees, utility AI, steering, and tactical planning |
| Procedural Generation | [procedural-generation.md](procedural-generation.md) | Noise fields, constraint solving, grammar generation, deterministic seeding, and pacing control |
| Game Physics | [game-physics.md](game-physics.md) | Rigid/soft bodies, collision detection, broadphase/narrowphase, solvers, and fixed timesteps |
| Game Architecture | [game-architecture.md](game-architecture.md) | ECS, frame loops, asset streaming, scene graphs, serialization, and memory budgets |
| Multiplayer Netcode | [multiplayer-netcode.md](multiplayer-netcode.md) | Client-side prediction, lag compensation, rollback, snapshots, interpolation, and authority |

### Graphics, Imaging, and Audio

| Title | File | When to Load |
| :--- | :--- | :--- |
| Real-Time Rendering | [realtime-rendering.md](realtime-rendering.md) | GPU pipelines, culling, LOD, frame graphs, post-processing, anti-aliasing, and XR budgets |
| Light Transport | [light-transport.md](light-transport.md) | Global illumination, ray/path tracing, shadow maps, probes, radiometry, and denoising |
| PBR Materials | [pbr-materials.md](pbr-materials.md) | Microfacet BRDFs, energy conservation, metallic/roughness workflows, subsurface, and shaders |
| Color Science | [color-science.md](color-science.md) | CIE colorimetry, perceptual spaces, wide gamuts, HDR transfer functions, ICC, and tone mapping |
| Image Processing | [image-processing.md](image-processing.md) | Filtering, resampling, compositing, morphology, codecs, vector rasterization, and computational imaging |
| Video Streaming | [video-streaming.md](video-streaming.md) | Video codecs, rate control, adaptive bitrate ladders, packaging, playback, and low-latency delivery |
| Spatial Audio | [spatial-audio.md](spatial-audio.md) | HRTF binauralization, ambisonics, occlusion, acoustic propagation, and reverb modeling |
| Interactive Audio | [interactive-audio.md](interactive-audio.md) | Adaptive music, dynamic mixing, voice budgets, loudness targets, and procedural sound design |
| Audio DSP | [audio-dsp.md](audio-dsp.md) | Real-time buffers, filters, FFT/spectral processing, dynamics, synthesis, and lock-free audio threads |

## Presets

| Preset | Summary | Vocabularies |
| :--- | :--- | :--- |
| Frontend UI Craft | Core interface craft, accessibility, design tokens, and visual QA | `visual-hierarchy`, `typography`, `color-design`, `layout`, `interaction`, `motion`, `ui-states`, `accessibility`, `design-systems`, `visual-qa` |
| Product & UX | Discovery, requirements, cognitive usability, flows, forms, IA, and microcopy | `product-discovery`, `product-requirements`, `ux-psychology`, `usability`, `user-flows`, `forms`, `information-architecture`, `ux-writing`, `experimentation`, `ethical-design` |
| Growth, Copy & Behavior | Activation, retention, behavioral mechanics, persuasive copy, and ethical guardrails | `behavioral-design`, `gamification`, `retention-mechanics`, `copywriting`, `ethical-design`, `experimentation` |
| AI Product & Agents | Generative UI patterns, agent architecture, evals, retrieval, and AI reliability | `ai-interaction-design`, `agent-engineering`, `ai-evals`, `ai-retrieval`, `ai-reliability` |
| Backend API & Data | Service contracts, modular architecture, domain modeling, storage, caching, and security | `api-design`, `software-architecture`, `software-qualities`, `domain-modeling`, `databases`, `caching`, `messaging`, `security`, `identity` |
| Distributed Systems & SRE | Consensus, concurrency, performance, networking, resilience, telemetry, and infrastructure | `distributed-systems`, `concurrency`, `runtime-performance`, `networking`, `reliability`, `observability`, `infrastructure` |
| Quality, Testing & PL Theory | Refactoring, review, debugging, testing, static analysis, formal methods, and compilers | `code-craft`, `code-review`, `debugging`, `testing`, `adversarial-testing`, `static-analysis`, `formal-methods`, `compilers`, `programming-languages` |
| CLI, SDK & Delivery | Developer ergonomics, SDK/CLI surfaces, technical docs, CI pipelines, and release craft | `sdk-design`, `cli-design`, `developer-experience`, `technical-documentation`, `continuous-integration`, `release-engineering` |
| Games, Graphics & Media | Gameplay systems, physics, netcode, GPU rendering, color science, imaging, video, and audio | `game-design`, `game-feel`, `character-animation`, `game-ai`, `procedural-generation`, `game-physics`, `game-architecture`, `multiplayer-netcode`, `realtime-rendering`, `light-transport`, `pbr-materials`, `color-science`, `image-processing`, `video-streaming`, `spatial-audio`, `interactive-audio`, `audio-dsp` |
