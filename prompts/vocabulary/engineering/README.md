# Software Engineering

Code craftsmanship, defect-focused review, developer interfaces across APIs/SDKs/CLIs/docs, web platform architecture and performance, build systems, continuous integration, programming languages, and compiler internals.

## Vocabulary Index

### Code Craft

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Code Craft | [code-craft.md](code-craft.md) | Universal | `software-architecture`, `code-review`, `testing`, `static-analysis` | Code smells, refactoring catalogs, legacy seams, Mikado method, naming clarity, and local maintainability |
| Code Review | [code-review.md](code-review.md) | Universal | `code-craft`, `testing`, `security`, `static-analysis` | Defect-focused critique, change sizing, risk-based inspection, and constructive review hygiene |

### Programming Languages

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Programming Languages | [programming-languages.md](programming-languages.md) | Universal | `compilers`, `formal-methods`, `static-analysis`, `sdk-design` | Type systems, algebraic effects, ownership/linearity, inference, and formal semantics |
| Compilers | [compilers.md](compilers.md) | Universal | `programming-languages`, `build-systems`, `memory-management`, `runtime-performance` | Parsing, IRs, SSA, optimization passes, register allocation, code generation, and JITs |

### Developer Interfaces

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Developer Experience | [developer-experience.md](developer-experience.md) | Universal | `api-design`, `sdk-design`, `cli-design`, `technical-documentation`, `platform-engineering` | Onboarding speed, diagnostics, local feedback loops, error ergonomics, and discoverability |
| API Design | [api-design.md](api-design.md) | Backend, Web | `sdk-design`, `software-architecture`, `integration-patterns`, `databases`, `security`, `networking` | Protocol contracts, pagination, idempotency, versioning, error shapes, and backward compatibility |
| SDK Design | [sdk-design.md](sdk-design.md) | Universal | `api-design`, `developer-experience`, `programming-languages`, `technical-documentation` | Client library ergonomics, strong typing, retries, auth hooks, and idiomatic language surfaces |
| CLI Design | [cli-design.md](cli-design.md) | Universal | `developer-experience`, `usability`, `ux-writing`, `technical-documentation` | Flags, subcommands, exit codes, piping, machine/human output, help text, and interactivity |
| Technical Documentation | [technical-documentation.md](technical-documentation.md) | Universal | `developer-experience`, `api-design`, `software-architecture`, `information-architecture`, `ux-writing` | Diataxis structure, RFCs, API references, controlled technical prose, and maintainability |

### Web Platform

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Frontend Architecture | [frontend-architecture.md](frontend-architecture.md) | Web | `browser-internals`, `web-performance`, `design-systems`, `software-architecture`, `ui-states`, `local-first-sync` | SSR/CSR/islands/hypermedia rendering, hydration, reactivity, component trees, CSS scoping, state/async caching, local-first sync, routing, bundling, and micro-frontends |
| Browser Internals | [browser-internals.md](browser-internals.md) | Web | `frontend-architecture`, `web-performance`, `runtime-performance`, `security`, `motion` | Critical rendering path, compositor layers, event loop, observers, Shadow DOM/top-layer, workers, bfcache/lifecycle, cross-origin isolation, partitioned storage, JS engine, and WebAssembly |
| Web Performance | [web-performance.md](web-performance.md) | Web | `browser-internals`, `frontend-architecture`, `runtime-performance`, `observability`, `caching`, `typography` | Core Web Vitals (LCP, INP, CLS), LoAF main-thread responsiveness, resource discovery, speculation rules, media budgets, and RUM |

### Build Tooling

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Build Systems | [build-systems.md](build-systems.md) | Universal | `continuous-integration`, `supply-chain-security`, `compilers`, `developer-experience`, `release-engineering` | Build DAGs, hermetic sandboxing, remote execution/caching, linking, bundling, codegen, and monorepo dependency resolution |
| Continuous Integration | [continuous-integration.md](continuous-integration.md) | Universal | `build-systems`, `supply-chain-security`, `release-engineering`, `testing`, `static-analysis`, `platform-engineering` | Trunk-based branching, merge queues, tiered CI pipelines, test sharding, flake repair, ephemeral runners, and OIDC isolation |
