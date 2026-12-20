# Game Architecture

## Simulation Loop and Determinism

- Fixed timestep with accumulator
- Render interpolation
- Sub-stepping
- Frame-rate independence
- Time-scale / pause layering
- Floating-point determinism
- Fixed-point arithmetic
- Deterministic simulation ordering
- Deterministic PRNG stream isolation

## Entity, Memory, and Data-Oriented Patterns

- Entity-Component-System (ECS)
- Archetype / chunked SoA storage
- Sparse sets
- Data-oriented design / cache locality
- Hot-cold data splitting
- Object pooling
- Arena / frame allocators
- Allocation-free update loops
- Double buffering
- Generational handles / safe indices
- Spatial partitioning (quadtree, octree, loose octree)
- Uniform grid / spatial hash

## Decoupling, Input, and State Management

- Command pattern (input abstraction, replay, undo / redo)
- Input action mapping / contexts
- Event queues
- Ring-buffered message buses
- Observer / signal dispatch
- Pushdown automata / game-state stack
- Dirty flags
- Flyweight / shared asset descriptors
- Service locator / dependency injection

## World Scale, Streaming, and Persistence

- Large-world coordinates
- Floating-point origin rebasing / shifted-origin sectors
- World streaming
- Cell loading / unloading
- Loading masking (corridors, elevators, fades)
- Asset reference counting / async handles
- Save-state serialization
- Schema versioning and migration
- Atomic save writes
- Telemetry / heatmaps / crash minidumps
- Kill switches / feature flags
