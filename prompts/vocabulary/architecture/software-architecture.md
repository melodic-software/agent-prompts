# Software Architecture

## Modular Complexity

- Composable primitives
- Deep vs. shallow modules
- Information hiding vs. information leakage
- Conceptual vs. temporal decomposition
- Pulling complexity downward
- Pass-through method and variable elimination
- General-purpose vs. special-purpose interfaces
- Tactical vs. strategic programming
- Cognitive load
- Change amplification
- Unknown unknowns

## Coupling-Cohesion Principles

- Static connascence (name, type, meaning, position, algorithm)
- Dynamic connascence (execution, timing, value, identity)
- Afferent vs. efferent coupling
- Instability vs. abstractness (zone of pain, zone of uselessness)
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

- Architecture Decision Records / ADRs and architectural trade-off logs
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
