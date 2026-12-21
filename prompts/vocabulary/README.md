# Domain Vocabulary

Atomic domain term lists organized by discipline under a three-hop progressive-disclosure tree. Read this root index first, open only the 1–3 matching `<domain>/README.md` sub-indexes, and load only the matching atomic `<slug>.md` slice(s)—following `Related` slugs when a problem crosses domain boundaries.

## Usage and Framing

- **Three-hop progressive disclosure:** Start here (`README.md`) to pick 1–3 relevant domain folders, open only those `<domain>/README.md` sub-indexes to filter slices Macro → Micro by `Scope` and `When to Load`, and fetch only the matched `<slug>.md` files.
- **Cross-domain traversal:** Use the `Related` column in each domain sub-index to follow direct links into neighboring disciplines without bulk-loading unrelated folders.
- **Precision hooks, not checklists:** Use each term list to sharpen diagnosis, design vocabulary, and critique—apply only concepts that solve a real constraint at the task's scale and criticality.
- **Brownfield alignment by default:** On existing codebases, follow established design systems, architectures, and local ubiquitous-language glossaries first, qualifying universal craft terms whenever they collide with local domain nouns.
- **Greenfield and evidence-grounded challenge:** Apply domain concepts proactively on greenfield work without ceremony, and challenge established patterns whenever aggregated evidence (live codebase state, measured friction, and authoritative consensus) proves a better alternative outweighs migration cost.
- **Path resolution:** Resolve slices relative to this index: `prompts/vocabulary/<domain>/<slug>.md` locally or `<PROMPTS_BASE_URL>/vocabulary/<domain>/<slug>.md` when fetching remotely.

## Domains

| Domain | Index | Slices | Covers |
| :--- | :--- | :--- | :--- |
| Visual Design | [design/README.md](design/README.md) | 10 | Visual hierarchy, layout, styles, typography, color, motion, design systems, data visualization, UI states, and visual QA |
| UX and Product | [ux/README.md](ux/README.md) | 18 | Discovery, PRDs, experimentation, retention, gamification, IA, user flows, usability, interaction, AI UX, forms, accessibility, i18n, ethics, UX psychology, behavioral design, copywriting, and microcopy |
| Engineering and DX | [engineering/README.md](engineering/README.md) | 16 | DX, API/SDK/CLI design, technical docs, code craft, review, releases, CI, testing, adversarial testing, static analysis, debugging, PL theory, compilers, and runtime performance |
| AI and Agents | [ai/README.md](ai/README.md) | 4 | Agent orchestration and tool contracts, hybrid retrieval and RAG, AI reliability and guardrails, and offline/online evals |
| Architecture and Data | [architecture/README.md](architecture/README.md) | 9 | Software architecture, quality attributes, domain modeling, formal methods, data engineering, messaging, databases, caching, and information retrieval |
| Systems and Security | [systems/README.md](systems/README.md) | 10 | Distributed systems, infrastructure, reliability, observability, networking, concurrency, security, identity, privacy, and cryptography |
| Games and Simulation | [games/README.md](games/README.md) | 33 | Core game design, feel, genres, mechanics across action/strategy/RPG/puzzle/survival, progression, economy, levels, narrative, procedural generation, AI, physics, architecture, and netcode |
| Graphics and Imaging | [graphics/README.md](graphics/README.md) | 16 | Real-time and stylized rendering, light transport, PBR materials, color science, 2D/3D animation, cameras, VFX, pixel art, tilemaps, image processing, video streaming, and XR rendering |
| Audio and Sound | [audio/README.md](audio/README.md) | 3 | Interactive music and dynamic mixing, 3D spatial audio and acoustic propagation, and real-time audio DSP |

## Presets

Cross-domain starter bundles for common workloads (domain-specific game and graphics presets live inside their domain sub-indexes):

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Web Product UI | `visual-hierarchy`, `typography`, `color-design`, `layout`, `interaction`, `motion`, `ui-states`, `accessibility` | Building or polishing user-facing web interfaces, flows, and visual hierarchy |
| Design Systems | `design-systems`, `color-design`, `typography`, `layout`, `ui-states`, `accessibility`, `visual-qa` | Architecting design tokens, reusable component APIs, theming, and visual regression gates |
| Product and UX | `product-discovery`, `product-requirements`, `ux-psychology`, `usability`, `user-flows`, `forms`, `information-architecture`, `ethical-design` | Framing product scope, designing journeys and IA, and diagnosing cognitive or usability friction |
| Content and Copy | `ux-writing`, `copywriting`, `information-architecture`, `internationalization`, `ethical-design`, `behavioral-design` | Writing product microcopy, conversion messaging, localized copy, and transparent consent flows |
| Frontend Performance and QA | `visual-qa`, `ui-states`, `accessibility`, `runtime-performance`, `testing`, `debugging`, `observability` | Diagnosing layout, rendering, interaction regressions, and end-to-end interface quality |
| API and Backend Service | `api-design`, `software-architecture`, `software-qualities`, `domain-modeling`, `databases`, `caching`, `messaging`, `security`, `identity` | Designing backend services, API contracts, storage schemas, asynchronous workflows, and access control |
| AI Agent System | `agent-engineering`, `ai-evals`, `ai-retrieval`, `ai-reliability`, `ai-interaction-design`, `observability`, `security` | Building LLM agents, RAG pipelines, evaluation harnesses, guardrails, and human-in-the-loop UI |
| Security and Trust | `security`, `identity`, `cryptography`, `privacy`, `adversarial-testing`, `static-analysis`, `ethical-design` | Threat modeling, authentication/authorization, cryptographic hygiene, privacy controls, and adversarial verification |
| Distributed Reliability | `distributed-systems`, `concurrency`, `networking`, `reliability`, `observability`, `infrastructure`, `runtime-performance`, `messaging` | Designing fault-tolerant distributed backends, SLOs, telemetry, network transport, and capacity resilience |
| Developer Tooling and CLI | `cli-design`, `sdk-design`, `developer-experience`, `technical-documentation`, `code-craft`, `testing`, `continuous-integration`, `release-engineering` | Crafting CLIs, SDKs, developer docs, refactoring workflows, CI pipelines, and release automation |
