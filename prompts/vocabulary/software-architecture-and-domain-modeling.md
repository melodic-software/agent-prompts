# Software Architecture and Domain Modeling Vocabulary

Read when designing or refactoring module boundaries, system topology, domain models, public contracts, architectural fitness, or brownfield modernization plans.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Module Depth, Coupling, and Cohesion](#module-depth-coupling-and-cohesion)
- [Architectural Styles and Topologies](#architectural-styles-and-topologies)
- [Domain-Driven Design: Strategic and Tactical](#domain-driven-design-strategic-and-tactical)
- [Application and Persistence Patterns](#application-and-persistence-patterns)
- [System Design, Contracts, and Evolutionary Governance](#system-design-contracts-and-evolutionary-governance)
- [Brownfield Modernization and Legacy Evolution](#brownfield-modernization-and-legacy-evolution)

## Module Depth, Coupling, and Cohesion

- **Complexity management:** Deep vs. shallow modules, information hiding vs. information leakage, conceptual vs. temporal decomposition, pulling complexity downward, eliminating pass-through methods and pass-through variables, general-purpose vs. special-purpose module interfaces, tactical vs. strategic programming, cognitive load, change amplification, unknown unknowns.
- **Coupling and cohesion taxonomy:** Static connascence (name, type, meaning, position, algorithm), dynamic connascence (execution, timing, value, identity), afferent vs. efferent coupling, instability and abstractness balance (zone of pain vs. zone of uselessness), cohesion spectrum (functional, sequential, communicational, procedural, temporal, logical, coincidental), Law of Demeter, encapsulation, minimal stable public surfaces.

## Architectural Styles and Topologies

- **Monolithic and modular topologies:** Layered architecture (closed vs. open layers, architecture sinkhole anti-pattern), Hexagonal / Ports and Adapters, Onion / Clean Architecture (dependency rule), Modular Monolith, Vertical Slice Architecture, Microkernel / Plugin Architecture, Pipes-and-Filters / Pipeline.
- **Distributed and service topologies:** Service-Based Architecture vs. Microservices, Event-Driven Architecture (mediator vs. broker topology), Cell-Based Architecture, Space-Based Architecture, Backend-for-Frontend (BFF), Sidecar, Ambassador, and Adapter topologies, control-plane vs. data-plane separation.

## Domain-Driven Design: Strategic and Tactical

- **Strategic design:** Ubiquitous Language, Subdomains (Core, Supporting, Generic), Bounded Context, Context Mapping (Partnership, Shared Kernel, Customer-Supplier, Conformist, Anti-Corruption Layer, Open Host Service, Published Language, Separate Ways, Big Ball of Mud).
- **Tactical building blocks:** Entities (identity continuity), Value Objects (structural equality and immutability), Aggregates and Aggregate Roots (transactional consistency boundaries, referencing external aggregates by identity), Domain Services, Domain Events, Repositories, Factories, Specifications, Anemic vs. Rich Domain Model, Modules / Cohesion Boundaries.

## Application and Persistence Patterns

- **Domain and data-access patterns:** Transaction Script vs. Table Module vs. Domain Model, Active Record vs. Data Mapper, Unit of Work, Identity Map, Gateway, Data Transfer Object (DTO) vs. View Model, Lazy Load vs. Eager Load tradeoffs.
- **Read/write separation and event state:** Command-Query Separation (CQS), Command Query Responsibility Segregation (CQRS — separating write invariants from read projections), Event Sourcing (append-only event log, state reconstruction, read projections, snapshots, event upcasting).

## System Design, Contracts, and Evolutionary Governance

- **Architecture governance:** Architectural characteristics (ISO/IEC 25010 quality attributes), Architectural Quantum (independent deployability, high functional cohesion, synchronous connascence scope), Evolutionary Fitness Functions (atomic vs. holistic, triggered vs. continuous), Architecture Decision Records (ADRs), C4 abstraction levels (Context, Container, Component, Code), Conway's Law and Inverse Conway Maneuver, stream-aligned team cognitive boundaries.
- **Boundary contracts:** Contract-First Design, schema compatibility modes (backward, forward, full), Semantic Versioning, Consumer-Driven Contracts, explicit boundary translation (Anti-Corruption Layers), dependency inversion and hot-swappable adapter seams.

## Brownfield Modernization and Legacy Evolution

- **Incremental coexistence and cutover:** Seams (object, link, preprocessing), Strangler Fig, Branch by Abstraction, Parallel Run / Shadow Traffic (dark launching), Bubble Context and Autonomous Bubble, Expand-and-Contract (parallel change), Sprout Method/Class and Wrap Method/Class.
- **Risk and debt stewardship:** Characterization / approval pinning before structural change, Chesterton's Fence, Technical Debt Quadrant (reckless vs. prudent crossed with deliberate vs. inadvertent), incremental boundary hardening over big-bang rewrites, preventing hybrid architectural drift.
