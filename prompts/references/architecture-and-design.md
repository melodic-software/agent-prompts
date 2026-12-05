# Architecture and Design

Read before choosing an architecture, comparing options, introducing abstractions or config, refactoring structure, or splitting multi-concern changes.

## Problem-First Option Analysis

- **Start from the problem and constraints:** State the concrete failure mode, requirement, and constraints before naming a solution so the design solves the actual bottleneck.
- **Compare concrete alternatives:** Evaluate 2–3 distinct options (including the simplest viable approach) with explicit "when to use" criteria, maintenance cost, and failure modes; verify patterns against canonical primary sources because popularity is not proof of correctness.
- **Make a grounded recommendation:** Name the recommended option and its supporting evidence or engineering judgment rather than stopping at a neutral list of tradeoffs.
- **Challenge legacy assumptions by impact:** Treat existing conventions and legacy choices as open to evidence-backed challenge; address blocking bottlenecks in dependency order.
- **Scale rigor proportionally:** Match design, documentation, and verification depth to consequence, uncertainty, and reversibility—preserve accuracy on production paths and relax standards only for explicitly marked prototypes or throwaways.
- **Preserve contractual guarantees:** Distinguish contractual behavior and real consumer dependencies from accidental behavior or defects; resolve tradeoffs against established priorities, record consequential choices, and avoid silently weakening one requirement to improve another.

## Architecture and Modularity

- **Target durable design qualities:** Build components to be modular, composable, reusable, generic, extensible, configurable, maintainable, and malleable—choose the simplest design that satisfies the contract and eases anticipated change while avoiding premature abstraction or optimization.
- **Favor vertical/feature-slice architecture and change locality:** Organize around cohesive feature or capability slices so code, tests, config, and docs that change together live together; maximize cohesion, minimize coupling, and limit blast radius so renames and moves avoid cascading multi-file or cross-repo edits.
- **Keep codebase layout modular for focused reading:** Structure modules and files into cohesive, focused slices rather than sprawling multi-concern files.
- **Apply SOLID where it simplifies change:** Honor Single Responsibility (one cohesive reason to change), Open-Closed (extend without editing core logic), Liskov Substitution (substitutable contracts), Interface Segregation (narrow role-specific interfaces), and Dependency Inversion (depend on abstractions via dependency injection).
- **Enforce separation of concerns and composition over inheritance:** Separate pure core logic (with immutable or type-enforced invariants) from orchestration, I/O, and policy at explicit injected side-effect boundaries; compose small independent units rather than building deep inheritance hierarchies.
- **Validate at boundaries, fail fast, and degrade gracefully:** Validate untrusted inputs and schemas at system edges before mutating state, fail explicitly with actionable diagnostics naming the invalid input or state, default fail-closed on malformed security or safety state, and release temporary resources cleanly on exit.
- **Layer cross-cutting behavior via decorators, middleware, and pipelines:** Extend behavior with logging, retries, validation, caching, or auth through composable decorators, middleware, or behavior pipelines rather than modifying core handlers.
- **Enforce encapsulation and change-resistant contracts:** Hide complexity behind deep modules and narrow facades; treat every public or external API as a coupling point that stays minimal and stable.
- **Use proven patterns only where warranted:** Reach for Gang of Four patterns, adapters/seams, mediator or event-driven decoupling (Hollywood Principle), CQS/CQRS to separate reads from mutations, clean modular monolith boundaries, and strategic/tactical domain-driven bounded contexts when they eliminate real coupling or change pain—never for ceremony or shallow pass-through wrappers.
- **Externalize validated single-source configuration:** Move policy, cadence, and operational knobs that genuinely vary into validated, documented single-source configuration so variation happens via config edits rather than code forks—without turning ordinary code into a configuration framework.
- **Prefer native capabilities and hot-swappable adapter seams:** Use built-in platform fields, types, templates, and capabilities before custom layers; isolate external providers, runtimes, and tools behind thin adapter seams (with a generic custom-command escape hatch where useful) to avoid lock-in.
- **Apply the deletion test and deterministic enforcement ladder:** Before adding any mechanism, verify no existing control covers the risk and name who acts on its output; enforce invariants by design first, then static analysis or hooks, then tests, and prompt prose last.

## Clean Code, DRY, and Naming

- **Honor DRY and single source of truth with a concept guard:** Give each rule, constant, schema, and shared concept one canonical owner and reuse it; extract shared abstractions for the same concept or demonstrated duplication, but avoid coupling independently changing features merely because their code looks similar.
- **Eliminate magic numbers and magic strings:** Extract named, descriptive constants (overridable for tests where timing or limits vary) instead of scattered literals, and enforce with static checks where available.
- **Practice Clean Code fundamentals:** Respect the Law of Demeter, group multi-argument signatures into parameter objects, keep functions and files cohesively bounded, and apply the Boy Scout Rule within touched scope without compliance-only churn.
- **Prioritize clarity and diagnostics over raw line count:** Remove redundant code, prose, and history/provenance comments only when behavior, comprehension, diagnostics, and ease of change remain intact; comment only non-obvious *why* invariants.
- **Maintain uniformity, semantic naming, and ubiquitous language:** Use explicit semantic names over overloaded labels, define abbreviations on first use, maintain a shared domain glossary, and keep conventions, casing, templates, and patterns uniform across connected repositories.

## Structural Change Decomposition

- **Keep one concern per change:** Separate structural refactoring, behavioral fixes, dependency bumps, schema migrations, and docs into small, independently reviewable, reversible increments.
- **Execute clean, complete cutovers:** Remove obsolete shims, compatibility aliases, dead code, orphaned artifacts, and unused config, and sweep cross-repository references instead of leaving legacy drift behind.
- **Keep reusable boundaries portable:** Strip consumer-specific identifiers, hardcoded paths, and private policy coupling from reusable artifacts; parameterize consumer-varying inputs at the top.
