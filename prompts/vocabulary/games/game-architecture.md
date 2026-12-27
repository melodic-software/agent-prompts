# Game Architecture

## Simulation Loop

- Fixed timestep with accumulator vs. variable delta time (decoupled deterministic simulation step vs. frame-scaled integration)
- Render interpolation
- Sub-stepping
- Frame-rate independence
- Pause layering vs. time scale (chosen parts, such as menus, keep running while the rest stops vs. all game time runs slower, faster, or not at all)
- Floating-point determinism
- Deterministic simulation ordering
- Deterministic PRNG stream isolation
- Deterministic replay version-pinning across engine patches

## Data-Oriented Runtime

- Entity-Component-System / ECS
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

## Runtime Decoupling

- Command pattern (input abstraction, replay, undo / redo)
- Event queues
- Ring-buffered message buses
- Observer / signal dispatch
- Pushdown automata / game-state stack
- Match state (where a match is as a whole: waiting to start, in progress, or over; apart from the state of the world in it)
- Dirty flags
- Flyweight / shared asset descriptors
- Service locator / dependency injection
- Externalized data tables (data-driven config)
- Sandboxed scripting VM
- Hot-reloadable data and script loops
- Simulation-vs.-presentation Ports-and-Adapters separation (isolating headless game rules from rendering, audio, and platform I/O behind explicit boundaries)
- Engine-core vs. game-specific dependency decoupling (enforcing one-way acyclic imports so reusable runtime layers never depend on title logic)

## World Streaming

- Camera-relative double-precision world coordinates
- Floating-point origin rebasing / shifted-origin sectors
- World streaming
- Cell loading / unloading
- Blocking vs. background loading (the game freezes until a file is read vs. loading goes on in another thread while the game keeps responding)
- Asset reference counting / async handles
- Cooked binary VFS / archive packs
- Fidelity-upgradeable asset and pipeline contracts (decoupling simulation entities from visual tiers through versioned asset manifests)

## Save Persistence

- Save-state serialization and chunked TLV / IFF binary save containers
- Forward-compatible unknown-field skipping
- Schema versioning and monotonic upgrader chains (v1 -> v2 -> v3)
- Atomic temp-write, fsync, rename, and ring-buffer backup slots
- Checkpoint vs. save point (where a failed player starts again vs. where progress is stored for a later session; some games let one place do both)
- Cloud save (saved games are copied to a server and follow the player to another computer)
