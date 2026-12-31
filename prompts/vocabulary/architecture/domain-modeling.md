# Domain Modeling

## Strategic Domain-Driven Design

- Ubiquitous language
- Module (a named group of concepts that belong together; it tells the story of the system, and its name is part of the ubiquitous language)
- Subdomains (core, supporting, generic)
- Bounded context
- Context mapping
- Partnership
- Shared kernel
- Customer-supplier
- Conformist
- Anti-Corruption Layer / ACL
- Open Host Service / OHS
- Published language
- Separate ways
- Big ball of mud
- Bubble context and autonomous bubble
- Event storming

## Tactical Building Blocks

- Entity (identity continuity)
- Value object (structural equality, immutability)
- Aggregate and Aggregate Root (transactional consistency boundary)
- Reference by identity
- Domain service
- Domain event
- Application service
- Repository
- Factory
- Specification
- Domain policy (a rule of the business that answers an event by starting the next command)
- Anemic vs. rich domain model
- Domain invariants
- Preemptive pluralization (modeling one as many early, only where a second is likely and widening later is costly)

## Application Layer Patterns

- Transaction script
- Table module
- Domain model
- Service layer
- Data Transfer Object / DTO
- View model
- Registry

## Persistence Mapping Patterns

- Active Record
- Data Mapper
- Unit of Work
- Identity Map
- Gateway
- Lazy load vs. eager load

## Read-Write Separation

- Command Query Responsibility Segregation / CQRS
- Event sourcing
- Append-only event log
- State reconstruction / hydration
- Read projections (inline vs. asynchronous)
- Snapshotting
- Event upcasting
- Event versioning
- Idempotent projections

## Type-Safe State Modeling

- Explicit finite state machine / FSM
- Statecharts (hierarchical states, orthogonal regions, guards)
- Making illegal states unrepresentable
- Discriminated unions (tagged unions)
- Exhaustive variant handling
- Newtype / branded identifiers
- Temporal coupling elimination
