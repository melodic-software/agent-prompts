# Software Architecture

## Modular Complexity

- Composable primitives
- Deep vs. shallow modules
- Information hiding vs. information leakage (list what is likely to change and give each decision one owner vs. several modules know it and change together)
- Conceptual vs. temporal decomposition (cut by what a part knows vs. by the order things happen, which spreads one decision over several modules)
- Pulling complexity downward
- Pass-through method and variable elimination
- General-purpose vs. special-purpose interfaces (fits uses beyond today's without adding features nobody needs yet vs. shaped around its first caller)
- Tactical vs. strategic programming
- Cognitive load
- Change amplification
- Unknown unknowns

## Coupling-Cohesion Principles

- Static connascence (name, type, meaning, position, algorithm)
- Dynamic connascence (execution, timing, value, identity)
- Afferent vs. efferent coupling
- Instability vs. abstractness (zone of pain, zone of uselessness; stable means hard to change because much depends on it, not good or finished)
- Cohesion spectrum (functional through coincidental)
- Package cohesion triad: REP, CCP, and CRP (reuse-release equivalence, common closure so things changing together live together, common reuse)
- Law of Demeter / Principle of Least Knowledge
- Encapsulation
- Minimal stable public surfaces
- Inversion of control / Hollywood principle ("don't call us, we'll call you": the framework decides when your code runs)
- Acyclic dependency principle

## Modular Topologies

- Layered architecture (closed vs. open layers, sinkhole anti-pattern)
- Hexagonal / Ports and Adapters (the core logic runs headless, without a user interface or database; app, web service, tests, and storage connect through thin adapters)
- Onion / Clean Architecture (dependency rule)
- Screaming Architecture (top-level directories and module boundaries express domain capabilities rather than frameworks or technical layers)
- Modular monolith
- Vertical slice architecture
- Microkernel / plugin architecture
- Pipes-and-filters / pipeline
- Blackboard architecture
- Module vs. plugin vs. package (unit of compiling and visibility vs. unit switched on or off vs. unit versioned and shipped; none implies the others)

## Product Families

- Commonality vs. variability (for a named set of products, what is true of all vs. what differs, each with its range; list both before drawing a boundary)
- Variation point (a place where a choice between products is left open on purpose; record its allowed values, default, and owner, and a named use for each)
- Binding time (when a choice becomes fixed: writing, building, starting, or running; later is more flexible and leaves more states to test)
- Core asset vs. product (a part designed, kept, and improved for several products vs. one product built from such parts plus a little of its own)
- Harvested vs. foundation platform (factored out of working products as they repeat vs. built before the products, with more risk of missing what they need)
- Reusable by design vs. proven reusable (independent of its first user and tested apart from it vs. used unchanged by a second real product)
- Clone-and-own (copy a part and maintain the copy apart; every shared fix must be repeated, so do it only when the two will follow different rules)

## Distributed Topologies

- Monolith vs. microservices
- Distributed monolith anti-pattern
- Database-per-service vs. shared-database coupling
- Service-based architecture
- Event-driven architecture (mediator vs. broker topology)
- Cell-based architecture
- Space-based architecture
- Backend-for-Frontend / BFF
- Sidecar, ambassador, and adapter topologies
- Control plane vs. data plane
- API composition and gateway aggregation

## Architectural Governance

- Architecture Decision Records / ADRs (each holds one decision, its reasons, and its trade-offs; together they form the decision log)
- One-way vs. two-way doors (irreversible vs. reversible decisions)
- Vendor lock-in (leaving a tool, format, or service costs so much that its owner sets the terms; keep work in open formats and test the export early)
- Architectural quantum
- Evolutionary fitness functions (atomic, holistic, triggered, continuous)
- C4 abstraction levels (Context, Container, Component, Code)
- Runtime unit vs. organizational unit (what executes as a deployable runtime boundary vs. how source code is organized; one does not follow from the other)
- Conway's Law and Inverse Conway Maneuver
- Stream-aligned team cognitive boundaries
- Source-of-truth split-brain (overlapping authority duplicated across repositories, configs, or stores that drift independently)

## Architectural Contracts

- Contract-first design
- Schema compatibility modes (backward, forward, full)
- Consumer-driven contracts
- Hot-swappable adapter seams

## Brownfield Modernization

- Strangler Fig
- Branch by Abstraction
- Incremental boundary hardening
- Hybrid architectural drift prevention
