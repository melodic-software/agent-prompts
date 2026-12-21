# Engineering and DX

Developer interfaces, code craft, verification, continuous delivery, debugging, static analysis, compilers, programming language theory, and runtime performance.

## Vocabulary Index

### Craft and Developer Interfaces

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Developer Experience | [developer-experience.md](developer-experience.md) | DX, Universal | `api-design`, `sdk-design`, `cli-design`, `technical-documentation` | Onboarding speed, diagnostics, local feedback loops, error ergonomics, and discoverability |
| API Design | [api-design.md](api-design.md) | Backend, DX | `sdk-design`, `software-architecture`, `security`, `networking` | Protocol contracts, pagination, idempotency, versioning, error shapes, and backward compatibility |
| SDK Design | [sdk-design.md](sdk-design.md) | DX, Libraries | `api-design`, `developer-experience`, `programming-languages`, `technical-documentation` | Client library ergonomics, strong typing, retries, auth hooks, and idiomatic language surfaces |
| CLI Design | [cli-design.md](cli-design.md) | DX, Tooling | `developer-experience`, `usability`, `ux-writing`, `technical-documentation` | Flags, subcommands, exit codes, piping, machine/human output, help text, and interactivity |
| Technical Documentation | [technical-documentation.md](technical-documentation.md) | DX, Universal | `developer-experience`, `api-design`, `information-architecture`, `ux-writing` | Diataxis structure, RFCs/ADRs, API references, controlled technical prose, and maintainability |
| Code Craft | [code-craft.md](code-craft.md) | Universal | `software-architecture`, `code-review`, `testing`, `static-analysis` | Code smells, refactoring catalogs, legacy seams, naming clarity, and local maintainability |
| Code Review | [code-review.md](code-review.md) | Universal | `code-craft`, `testing`, `security`, `static-analysis` | Defect-focused critique, change sizing, risk-based inspection, and constructive review hygiene |

### Quality and Delivery

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Release Engineering | [release-engineering.md](release-engineering.md) | Delivery, Ops | `continuous-integration`, `reliability`, `infrastructure`, `observability` | Progressive delivery, versioning, artifacts, provenance, migrations, and safe rollbacks |
| Continuous Integration | [continuous-integration.md](continuous-integration.md) | Delivery, DX | `release-engineering`, `testing`, `static-analysis`, `infrastructure` | Build pipelines, caching, affected-only runs, flake management, and hermetic execution |
| Testing | [testing.md](testing.md) | Universal, QA | `adversarial-testing`, `code-craft`, `continuous-integration`, `debugging` | TDD, test doubles, behavioral/contract/integration coverage, oracles, and hermetic fixtures |
| Adversarial Testing | [adversarial-testing.md](adversarial-testing.md) | QA, Security | `testing`, `security`, `formal-methods`, `distributed-systems` | Fuzzing, property-based testing, mutation testing, fault injection, and simulation testing |
| Static Analysis | [static-analysis.md](static-analysis.md) | QA, Security | `compilers`, `programming-languages`, `security`, `continuous-integration` | Abstract interpretation, dataflow/taint analysis, linters, sanitizers, and SAST/SCA gates |
| Debugging | [debugging.md](debugging.md) | Universal | `observability`, `testing`, `runtime-performance`, `concurrency` | Root-cause isolation, deterministic reproduction, bisection, hypothesis testing, and diagnostics |

### Languages and Runtime Internals

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Programming Languages | [programming-languages.md](programming-languages.md) | PL, Systems | `compilers`, `formal-methods`, `static-analysis`, `sdk-design` | Type systems, algebraic effects, ownership/linearity, inference, and formal semantics |
| Compilers | [compilers.md](compilers.md) | PL, Systems | `programming-languages`, `runtime-performance`, `static-analysis`, `formal-methods` | Parsing, IRs, SSA, optimization passes, register allocation, code generation, and JITs |
| Runtime Performance | [runtime-performance.md](runtime-performance.md) | Systems, Universal | `concurrency`, `compilers`, `observability`, `caching` | Profiling, memory hierarchy, CPU/GC behavior, latency laws, and throughput optimization |
