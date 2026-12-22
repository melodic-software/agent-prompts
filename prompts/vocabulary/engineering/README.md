# Software Engineering

Code craftsmanship, defect-focused review, developer interfaces across APIs/SDKs/CLIs/docs, continuous integration, programming languages, and compiler internals.

## Vocabulary Index

### Code Craft

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Code Craft | [code-craft.md](code-craft.md) | Universal | `software-architecture`, `code-review`, `testing`, `static-analysis` | Code smells, refactoring catalogs, legacy seams, Mikado method, naming clarity, and local maintainability |
| Code Review | [code-review.md](code-review.md) | Universal | `code-craft`, `testing`, `security`, `static-analysis` | Defect-focused critique, change sizing, risk-based inspection, and constructive review hygiene |

### Developer Interfaces

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Developer Experience | [developer-experience.md](developer-experience.md) | Universal | `api-design`, `sdk-design`, `cli-design`, `technical-documentation` | Onboarding speed, diagnostics, local feedback loops, error ergonomics, and discoverability |
| API Design | [api-design.md](api-design.md) | Backend, Web | `sdk-design`, `software-architecture`, `security`, `networking` | Protocol contracts, pagination, idempotency, versioning, error shapes, and backward compatibility |
| SDK Design | [sdk-design.md](sdk-design.md) | Universal | `api-design`, `developer-experience`, `programming-languages`, `technical-documentation` | Client library ergonomics, strong typing, retries, auth hooks, and idiomatic language surfaces |
| CLI Design | [cli-design.md](cli-design.md) | Universal | `developer-experience`, `usability`, `ux-writing`, `technical-documentation` | Flags, subcommands, exit codes, piping, machine/human output, help text, and interactivity |
| Technical Documentation | [technical-documentation.md](technical-documentation.md) | Universal | `developer-experience`, `api-design`, `information-architecture`, `ux-writing` | Diataxis structure, RFCs/ADRs, API references, controlled technical prose, and maintainability |

### Build Tooling

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Continuous Integration | [continuous-integration.md](continuous-integration.md) | Universal | `release-engineering`, `testing`, `static-analysis`, `infrastructure` | Build pipelines, caching, affected-only runs, flake management, and hermetic execution |
| Programming Languages | [programming-languages.md](programming-languages.md) | Universal | `compilers`, `formal-methods`, `static-analysis`, `sdk-design` | Type systems, algebraic effects, ownership/linearity, inference, and formal semantics |
| Compilers | [compilers.md](compilers.md) | Universal | `programming-languages`, `runtime-performance`, `static-analysis`, `formal-methods` | Parsing, IRs, SSA, optimization passes, register allocation, code generation, and JITs |
