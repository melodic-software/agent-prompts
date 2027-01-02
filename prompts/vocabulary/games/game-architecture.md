# Game Architecture

## Simulation Loop

- Fixed timestep with accumulator vs. variable delta time (decoupled deterministic simulation step vs. frame-scaled integration)
- Render interpolation
- Sub-stepping
- Frame-rate independence
- Pause layering vs. time scale (chosen parts, such as menus, keep running while the rest stops vs. all game time runs slower, faster, or not at all)
- Deterministic simulation ordering
- Deterministic PRNG stream isolation
- Deterministic replay version-pinning across engine patches

## Data-Oriented Runtime

- Entity-Component-System / ECS (entities are ids, components hold only data, systems hold the behavior; building objects from components does not require it)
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
- Direct call vs. polling vs. event (call downward; poll when few things are watched; raise an event when the sender should not know who listens)
- Mediator (a higher part passes data between two that never call each other, as when gameplay reads the ground and tells audio which step to play)
- Pushdown automata / game-state stack
- Match state (where a match is as a whole: waiting to start, in progress, or over; apart from the state of the world in it)
- Dirty flags
- Flyweight / shared asset descriptors
- Service locator / dependency injection
- Externalized data tables (data-driven config: files say what exists, code says what is possible; done when a designer adds an item with no code change)
- Type object (one class in code and one data record for each kind of enemy or item, so a new kind that differs only in values needs no new class)
- Gameplay tag (a name from one registered tree, such as Movement.Mode.Swimming, that objects carry and rules check in place of many separate flags)
- Sandboxed scripting VM
- Scripting tiers (prepared triggers for most authors, a full language for the few who program; give each the smallest tier that does the job)
- Hot-reloadable data and script loops
- Simulation-vs.-presentation Ports-and-Adapters separation (rules run headless; rendering, audio, storage, and time join through a few ports, each with one purpose)

## Extension Boundaries

- Engine-core vs. game-specific dependency decoupling (one-way, acyclic imports; proof: the shared part builds with every game folder absent, and a wrong import fails)
- Engine vs. shared core vs. genre layer vs. game code (one way to layer: any game, own rule-free parts, similar games, one title; place a part as low as it fits)
- Game engine vs. rendering library (usually also covers physics, audio, input, and assets, often with an editor, vs. only draws, such as three.js, so the game adds the rest)
- In-house / proprietary engine vs. licensed or open-source engine (built and kept up by the studio itself vs. taken from others; the first costs upkeep for as long as games use it)
- Port (the same game brought to another platform, engine, or language; parts tied to the old engine are often rebuilt, so compare behavior)
- Genre-specific vs. general engine (most engines lean toward the games they were built for; before adopting one, try the new game's riskiest needs in it)
- Extension point (a documented place where a package adds something without editing the base, which never names it; build each at its first real use)
- Optional feature module / game feature plugin (code, content, and data of one feature, switched as a unit; the game runs without it and says so if a save needs it)
- Testing a part in isolation (run it in a project that holds only what it declares; a test room inside the full game can hide missing links)

## World Streaming

- Camera-relative double-precision world coordinates
- Floating-point origin rebasing / shifted-origin sectors
- World streaming
- Cell loading / unloading
- Blocking vs. background loading (the game freezes until a file is read vs. loading goes on in another thread while the game keeps responding)
- Asset reference counting / async handles
- Hard vs. soft reference (the target loads together with whatever points to it vs. only on request; careless hard ones can load every asset at startup)
- Cooked binary VFS / archive packs
- Fidelity-upgradeable asset and pipeline contracts (decoupling simulation entities from visual tiers through versioned asset manifests)

## Save Persistence

- Save-state serialization and chunked TLV / IFF binary save containers
- Forward-compatible unknown-field skipping
- Schema versioning and monotonic upgrader chains (v1 -> v2 -> v3; store the version from the first save that anyone outside the team keeps)
- Save that needs missing content (it loads without the add-on or says why not; one console maker tests this, so decide before the save format is fixed)
- Atomic temp-write, fsync, rename, and ring-buffer backup slots
- Checkpoint vs. save point (where a failed player starts again vs. where progress is stored for a later session; some games let one place do both)
- Cloud save (saved games are copied to a server and follow the player to another computer)
