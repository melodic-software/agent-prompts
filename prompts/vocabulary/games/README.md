# Game Craft

Core game design, tactile feel, level and encounter architecture, economy balancing, real-time simulation engines, procedural generation, and multiplayer netcode.

## Vocabulary Index

### Game Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Design | [game-design.md](game-design.md) | Realtime | `game-feel`, `level-design`, `puzzle-mechanics`, `behavioral-design` | Core/meta loops, flow, agency, skill atoms, feedback loops, counterplay, and pacing |
| Game Feel | [game-feel.md](game-feel.md) | Realtime | `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Movement forgiveness, ADSR envelopes, hitstop, screen shake, frame data, knockback, and tactile feedback |
| Level Design | [level-design.md](level-design.md) | Realtime, 2D, 3D | `game-design`, `encounter-design`, `game-cameras`, `tilemaps` | Blockout metrics, golden path, prospect/refuge, locks/valves, sightlines, landmarks, and encounter spaces |
| Encounter Design | [encounter-design.md](encounter-design.md) | Realtime, 2D, 3D | `level-design`, `game-ai`, `melee-combat`, `shooter-mechanics` | Enemy-role synergies, combat pacing directors, credit-based spawning, arena geometry, multi-phase boss choreography, and encounter fairness |
| Narrative Design | [narrative-design.md](narrative-design.md) | Universal | `game-design`, `level-design`, `ux-writing`, `internationalization` | Branching/foldback structures, storylets, ludonarrative harmony, barks, quest states, and VO/localization |
| Game UI | [game-ui.md](game-ui.md) | Realtime | `visual-hierarchy`, `interaction`, `ui-states`, `game-accessibility` | Diegetic/spatial/meta HUDs, 10-foot legibility, D-pad focus graphs, radial menus, inventory, and combat plates |
| Game Accessibility | [game-accessibility.md](game-accessibility.md) | Realtime | `accessibility`, `game-ui`, `game-input`, `xr-rendering` | Visual contrast/captions, remapping, toggle-vs-hold, assist sliders, vestibular comfort, and cognitive options |
| Game Economy | [game-economy.md](game-economy.md) | Realtime | `game-design`, `rpg-systems`, `roguelike-mechanics`, `simulation-systems` | Faucets/sinks, inflation control, scaling curves, PRD/pity loot, Machinations modeling, and skill ratings |
| Game Input | [game-input.md](game-input.md) | Realtime | `game-feel`, `game-accessibility`, `interaction`, `fighting-mechanics` | Action contexts, scancode binding, chords, hot-swap stability, raw mouse, deadzones, gyro, touch, and haptics |
| Game Production | [game-production.md](game-production.md) | Realtime | `game-architecture`, `testing`, `release-engineering`, `observability` | Vertical slices, budgets, blind playtesting, telemetry heatmaps, platform cert, delta patches, and live-ops safety |
| Multiplayer Design | [multiplayer-design.md](multiplayer-design.md) | Realtime, Distributed | `multiplayer-netcode`, `game-design`, `game-economy`, `shooter-mechanics` | Co-op verbs, non-verbal pings, revive loops, 1vN balance, anti-snowball pacing, lobbies, and spectators |

### Simulation Engine

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Math | [game-math.md](game-math.md) | Realtime, 2D, 3D | `game-physics`, `game-cameras`, `realtime-rendering`, `tilemaps` | Coordinate handedness, transforms, quaternions, springs, splines, analytic SDFs, intersections, and hex math |
| Game Architecture | [game-architecture.md](game-architecture.md) | Realtime | `runtime-performance`, `concurrency`, `realtime-rendering`, `game-production` | Fixed timesteps, ECS, data-oriented pools, event buses, world streaming, residency budgets, and save evolution |
| Game Physics | [game-physics.md](game-physics.md) | Realtime, 2D, 3D | `game-math`, `game-feel`, `racing-mechanics`, `character-animation` | Broad/narrow collision, CCD, sequential impulse/XPBD solvers, joints, soft bodies, fluids, and character sweeps |
| Game AI | [game-ai.md](game-ai.md) | Realtime | `level-design`, `encounter-design`, `stealth-mechanics`, `tactics-mechanics` | FSM/HFSM, behavior trees, utility AI, GOAP, perception, NavMesh, flow fields, and local avoidance |
| Procedural Generation | [procedural-generation.md](procedural-generation.md) | Realtime, 2D, 3D | `roguelike-mechanics`, `level-design`, `tilemaps`, `simulation-systems` | Deterministic noise, WFC, dungeon grammars, expressive range, biome scattering, and terrain erosion |
| Multiplayer Netcode | [multiplayer-netcode.md](multiplayer-netcode.md) | Realtime, Distributed | `multiplayer-design`, `networking`, `distributed-systems`, `security` | Server authority, prediction/reconciliation, lag compensation, rollback, snapshot delta compression, and anti-cheat |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Game Feel Polish | `game-feel`, `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Tightening movement responsiveness, hitstop, camera shake, VFX beats, and tactile audio feedback |
| Competitive Multiplayer Arena | `game-design`, `game-feel`, `game-input`, `multiplayer-design`, `multiplayer-netcode`, `shooter-mechanics`, `game-production` | PvP arenas requiring fair netcode, crisp input feel, anti-snowball pacing, and live-ops rigor |
