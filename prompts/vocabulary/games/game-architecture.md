# Game Architecture

## Simulation Loop and Determinism

- Fixed timestep with accumulator
- Render interpolation
- Sub-stepping
- Frame-rate independence
- Time-scale / pause layering
- Floating-point determinism
- Deterministic simulation ordering
- Deterministic PRNG stream isolation
- Deterministic replay version-pinning across engine patches

## Entity, Memory, and Data-Oriented Patterns

- Entity-Component-System (ECS)
- Scene graph vs. flat transform hierarchies
- Archetype / chunked SoA storage
- Sparse sets
- Data-oriented design / cache locality
- Hot-cold data splitting
- Object pooling
- Arena / frame allocators
- Platform memory pools / asset residency budgets
- Allocation-free update loops
- Frame-pipelined job graphs / fiber schedulers
- Double buffering
- Generational handles / safe indices
- Stable persistent entity GUIDs across save/load and streaming
- Deferred entity-destruction queues (safe end-of-tick tombstoning)
- Spatial partitioning (quadtree, octree, loose octree)
- Uniform grid / spatial hash

## Decoupling, Input, and State Management

- Command pattern (input abstraction, replay, undo / redo)
- Event queues
- Ring-buffered message buses
- Observer / signal dispatch
- Pushdown automata / game-state stack
- Dirty flags
- Flyweight / shared asset descriptors
- Service locator / dependency injection
- Externalized data tables (data-driven config)
- Sandboxed scripting VM
- Hot-reloadable data and script loops
- Simulation-vs.-presentation Ports-and-Adapters separation (isolating headless game rules from rendering, audio, and platform I/O behind explicit boundaries)
- Engine-core vs. game-specific dependency decoupling (enforcing one-way acyclic imports so reusable runtime layers never depend on title logic)

## World Scale, Streaming, and Persistence

- Camera-relative double-precision world coordinates
- Floating-point origin rebasing / shifted-origin sectors
- World streaming
- Cell loading / unloading
- Asset reference counting / async handles
- Cooked binary VFS / archive packs
- Fidelity-upgradeable asset and pipeline contracts (decoupling simulation entities from visual tiers through versioned asset manifests)
- Save-state serialization and chunked TLV / IFF binary save containers
- Forward-compatible unknown-field skipping
- Schema versioning and monotonic upgrader chains (v1 -> v2 -> v3)
- Atomic temp-write, fsync, rename, and ring-buffer backup slots
