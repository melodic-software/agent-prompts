# Game Craft

Core game design, difficulty design, genre taxonomy, tactile feel, level and encounter architecture, cutscenes, menus and settings around the play, economy balancing, computer-controlled characters, real-time simulation and continuum physics, live-tuning tooling, procedural generation, and multiplayer netcode.

## Vocabulary Index

### Game Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Design | [game-design.md](game-design.md) | Realtime | `difficulty-design`, `genre-taxonomy`, `game-feel`, `level-design`, `puzzle-mechanics`, `behavioral-design` | Core/meta loops, flow, agency, skill atoms, feedback loops, counterplay, and pacing |
| Difficulty Design | [difficulty-design.md](difficulty-design.md) | Realtime | `game-design`, `game-accessibility`, `encounter-design`, `game-feel`, `game-production` | Telling hard from punishing or unclear, choosing and naming difficulty levels, scaling and adapting challenge, and measuring where players fail |
| Genre Taxonomy | [genre-taxonomy.md](genre-taxonomy.md) | Realtime | `game-design`, `game-art-styles`, `platformer-mechanics`, `shooter-mechanics`, `rpg-systems`, `strategy-mechanics`, `simulation-systems`, `puzzle-mechanics`, `story-settings` | Naming what the player does, telling neighboring genres apart, and keeping genre separate from look and setting |
| Game Feel | [game-feel.md](game-feel.md) | Realtime | `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Movement forgiveness, ADSR envelopes, hitstop, screen shake, frame data, knockback, and tactile feedback |
| Level Design | [level-design.md](level-design.md) | Realtime, 2D, 3D | `game-design`, `encounter-design`, `game-cameras`, `tilemaps`, `composition` | Blockout metrics, golden path, prospect/refuge, locks/valves, sightlines, landmarks, and encounter spaces |
| Encounter Design | [encounter-design.md](encounter-design.md) | Realtime, 2D, 3D | `level-design`, `game-ai`, `melee-combat`, `shooter-mechanics` | Enemy-role synergies, combat pacing directors, credit-based spawning, arena geometry, multi-phase boss choreography, and encounter fairness |
| Narrative Design | [narrative-design.md](narrative-design.md) | Universal | `game-design`, `cutscene-design`, `level-design`, `ux-writing`, `internationalization`, `screenwriting` | Story bibles, branching/foldback structures, storylets, ludonarrative harmony, barks, quest states, and VO/localization |
| Cutscene Design | [cutscene-design.md](cutscene-design.md) | Realtime, 3D | `narrative-design`, `directing`, `storyboarding`, `camera-movement`, `game-cameras`, `character-animation`, `screen-formats`, `theater` | Kinds of story scenes, playable set pieces, QTEs, handing control over and back, skipping, and building scenes on an engine timeline |
| Game UI | [game-ui.md](game-ui.md) | Realtime | `game-shell`, `visual-hierarchy`, `interaction`, `ui-states`, `game-accessibility` | Diegetic/spatial/meta HUDs, screen layout archetypes, 10-foot legibility, D-pad focus graphs, radial menus, inventory, and combat plates |
| Game Shell | [game-shell.md](game-shell.md) | Realtime | `game-ui`, `game-accessibility`, `game-architecture`, `graphics-scalability`, `ui-states` | Splash and title screens, loading, pause rules, layered menus, settings, save slots, notices, and end-of-run results |
| Game Accessibility | [game-accessibility.md](game-accessibility.md) | Realtime | `accessibility`, `difficulty-design`, `game-ui`, `game-input`, `xr-rendering` | Visual contrast/captions, remapping, toggle-vs-hold, assist sliders, vestibular comfort, and cognitive options |
| Game Economy | [game-economy.md](game-economy.md) | Realtime | `game-design`, `rpg-systems`, `roguelike-mechanics`, `simulation-systems` | Faucets/sinks, inflation control, scaling curves, PRD/pity loot, Machinations modeling, and skill ratings |
| Game Input | [game-input.md](game-input.md) | Realtime | `game-feel`, `game-accessibility`, `interaction`, `fighting-mechanics` | Action contexts, scancode binding, chords, hot-swap stability, raw mouse, deadzones, gyro, touch, and haptics |
| Game Production | [game-production.md](game-production.md) | Realtime | `game-architecture`, `game-tooling`, `testing`, `release-engineering`, `observability`, `marketing`, `trailers` | Vertical slices, budgets, blind playtesting, telemetry heatmaps, platform cert, store release, credits, delta patches, and live-ops safety |
| Multiplayer Design | [multiplayer-design.md](multiplayer-design.md) | Realtime, Distributed | `multiplayer-netcode`, `game-design`, `game-economy`, `shooter-mechanics`, `live-production` | Co-op verbs, non-verbal pings, revive loops, 1vN balance, anti-snowball pacing, lobbies, and spectators |

### Simulation Engine

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Math | [game-math.md](game-math.md) | Realtime, 2D, 3D | `game-physics`, `game-cameras`, `realtime-rendering`, `tilemaps` | Coordinate handedness, transforms, quaternions, springs, splines, analytic SDFs, intersections, and hex math |
| Game Architecture | [game-architecture.md](game-architecture.md) | Realtime | `runtime-performance`, `concurrency`, `realtime-rendering`, `game-production`, `game-tooling` | Fixed timesteps, ECS, data-oriented pools, event buses, world streaming, residency budgets, and save evolution |
| Game Physics | [game-physics.md](game-physics.md) | Realtime, 2D, 3D | `game-math`, `continuum-physics`, `game-feel`, `racing-mechanics`, `character-animation` | Broad/narrow collision, CCD, sequential impulse/XPBD/Featherstone solvers, discrete rigid-body constraints, and character sweeps |
| Continuum Physics | [continuum-physics.md](continuum-physics.md) | Realtime, 2D, 3D | `game-physics`, `game-math`, `gpu-programming`, `pbr-materials`, `game-vfx` | Eulerian/SPH/FLIP/MPM fluids, wave-buoyancy sync, XPBD/FEM cloth, falling-sand/DEM granular fracture, and aero/hydrodynamics |
| Game Tooling | [game-tooling.md](game-tooling.md) | Realtime | `game-architecture`, `game-production`, `developer-experience`, `testing`, `realtime-rendering` | Immediate-mode live-tuning panels, CVars, in-world annotation pins, VCS config export, spatial debug gizmos, AI decision logs, telemetry console, input and state replay, and headless verification bridges |
| Game AI | [game-ai.md](game-ai.md) | Realtime | `level-design`, `encounter-design`, `stealth-mechanics`, `horror-mechanics`, `tactics-mechanics`, `game-tooling` | FSM/HFSM, behavior trees, utility AI, GOAP, NPCs vs. bots, believability, perception, AI directors, learning, NavMesh, flow fields, and local avoidance |
| Procedural Generation | [procedural-generation.md](procedural-generation.md) | Realtime, 2D, 3D | `roguelike-mechanics`, `level-design`, `tilemaps`, `simulation-systems` | Deterministic noise, WFC, dungeon grammars, expressive range, biome scattering, and terrain erosion |
| Multiplayer Netcode | [multiplayer-netcode.md](multiplayer-netcode.md) | Realtime, Distributed | `multiplayer-design`, `networking`, `distributed-systems`, `security` | Server authority, prediction/reconciliation, lag compensation, rollback, snapshot delta compression, and anti-cheat |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Game Feel Polish | `game-feel`, `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Tightening movement responsiveness, hitstop, camera shake, VFX beats, and tactile audio feedback |
| Competitive Multiplayer Arena | `game-design`, `game-feel`, `game-input`, `multiplayer-design`, `multiplayer-netcode`, `shooter-mechanics`, `game-production` | PvP arenas requiring fair netcode, crisp input feel, anti-snowball pacing, and live-ops rigor |
| Game Look Selection | `game-art-styles`, `style-traits`, `imitated-media`, `story-settings`, `production-design`, `hardware-era-looks`, `game-cameras`, `art-direction` | Choosing and briefing a look as separate choices of style, trait, medium, period, and view before concept art or generated pictures |
| In-Engine Cutscene | `cutscene-design`, `directing`, `storyboarding`, `camera-movement`, `screen-acting`, `character-animation`, `video-editing` | Planning, staging, and building a story scene inside a game, including the way into it and back to play |
| Game Pre-Production | `game-design`, `genre-taxonomy`, `game-production`, `art-direction`, `concept-art`, `narrative-design`, `level-design`, `storyboarding` | Establishing design pillars, living style bible, interactive beat boards, riskiest assumptions, and pre-production greenlight criteria |
| Holistic Game Direction | `game-design`, `narrative-design`, `art-direction`, `level-design`, `game-ui`, `interactive-audio`, `game-feel` | Unifying cross-modal ludic prosody, Aristotelian dramatic unity, visual-mechanical coherence, spatial grammar, diegetic HUD, and sensory cadence |
