# Game Craft

Core game design, difficulty design, balance, tutorials, social play, genre taxonomy, tactile feel, level and encounter architecture, cutscenes, menus and settings around the play, economy balancing, studio production, roles, playtesting, fault hunting, law, age ratings, publishing, live operations, computer-controlled characters, autonomous navigation and steering, real-time simulation and continuum physics, live-tuning tooling, content pipelines, procedural generation, and multiplayer netcode.

## Vocabulary Index

### Game Design

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Design | [game-design.md](game-design.md) | Realtime | `difficulty-design`, `game-balance`, `genre-taxonomy`, `game-feel`, `level-design`, `puzzle-mechanics`, `behavioral-design` | Core/meta loops, flow, agency, skill atoms, feedback loops, counterplay, and pacing |
| Difficulty Design | [difficulty-design.md](difficulty-design.md) | Realtime | `game-design`, `game-accessibility`, `encounter-design`, `game-feel`, `game-production`, `game-balance` | Telling hard from punishing or unclear, choosing and naming difficulty levels, scaling and adapting challenge, and measuring where players fail |
| Game Balance | [game-balance.md](game-balance.md) | Universal | `difficulty-design`, `game-economy`, `rpg-systems`, `tabletop-design`, `game-testing`, `social-play` | Matches that are decided too early, trouble among three or more players, fair starts, combat scaling, competitive balance, skill ratings, and finding the right numbers |
| Genre Taxonomy | [genre-taxonomy.md](genre-taxonomy.md) | Realtime | `game-design`, `game-art-styles`, `platformer-mechanics`, `shooter-mechanics`, `rpg-systems`, `strategy-mechanics`, `simulation-systems`, `puzzle-mechanics`, `story-settings` | Naming what the player does, telling neighboring genres apart, and keeping genre separate from look and setting |
| Game Feel | [game-feel.md](game-feel.md) | Realtime | `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Movement forgiveness, ADSR envelopes, hitstop, screen shake, frame data, knockback, and tactile feedback |
| Level Design | [level-design.md](level-design.md) | Realtime, 2D, 3D | `game-design`, `encounter-design`, `game-cameras`, `tilemaps`, `composition` | Blockout metrics, level passes, golden path, prospect/refuge, locks/valves, sightlines, landmarks, and encounter spaces |
| Encounter Design | [encounter-design.md](encounter-design.md) | Realtime, 2D, 3D | `level-design`, `game-ai`, `melee-combat`, `shooter-mechanics` | Enemy-role synergies, combat pacing directors, credit-based spawning, arena geometry, multi-phase boss choreography, and encounter fairness |
| Narrative Design | [narrative-design.md](narrative-design.md) | Universal | `game-design`, `cutscene-design`, `level-design`, `ux-writing`, `internationalization`, `screenwriting` | Story bibles, branching/foldback structures, storylets, ludonarrative harmony, barks, quest states, and VO/localization |
| Cutscene Design | [cutscene-design.md](cutscene-design.md) | Realtime, 3D | `narrative-design`, `directing`, `storyboarding`, `camera-movement`, `game-cameras`, `character-animation`, `screen-formats`, `theater` | Kinds of story scenes, playable set pieces, QTEs, handing control over and back, skipping, and building scenes on an engine timeline |
| Game UI | [game-ui.md](game-ui.md) | Realtime | `game-shell`, `visual-hierarchy`, `interaction`, `ui-states`, `game-accessibility` | Diegetic/spatial/meta HUDs, screen layout archetypes, 10-foot legibility, D-pad focus graphs, radial menus, inventory, and combat plates |
| Game Shell | [game-shell.md](game-shell.md) | Realtime | `game-ui`, `game-accessibility`, `game-architecture`, `graphics-scalability`, `ui-states` | Splash and title screens, loading, pause rules, layered menus, settings, save slots, notices, and end-of-run results |
| Game Accessibility | [game-accessibility.md](game-accessibility.md) | Realtime | `accessibility`, `difficulty-design`, `game-ui`, `game-input`, `xr-rendering` | Visual contrast/captions, remapping, toggle-vs-hold, assist sliders, vestibular comfort, and cognitive options |
| Tutorial Design | [tutorial-design.md](tutorial-design.md) | Universal | `game-design`, `difficulty-design`, `playtesting`, `usability`, `ux-psychology` | Planning a newcomer's first minutes, ways to teach during play, what learning research says, and checking that people got it |
| Social Play | [social-play.md](social-play.md) | Universal | `multiplayer-design`, `tabletop-design`, `game-balance`, `playtesting` | Games for friends: being out without waiting, talking and laughing together, out-of-band voice chat vs. in-game social loops (no automatic multiplayer mandate), watchers who take part, and words from improvised theater |
| Game Economy | [game-economy.md](game-economy.md) | Realtime | `game-balance`, `game-design`, `rpg-systems`, `roguelike-mechanics`, `simulation-systems` | Faucets/sinks, inflation control, PRD/pity loot, Machinations modeling, and ethical monetization |
| Game Input | [game-input.md](game-input.md) | Realtime | `game-feel`, `game-accessibility`, `interaction`, `fighting-mechanics` | Action contexts, scancode binding, chords, hot-swap stability, raw mouse, deadzones, gyro, touch, and haptics |

### Studio Practice

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Production | [game-production.md](game-production.md) | Realtime | `creative-production`, `project-planning`, `studio-roles`, `game-architecture`, `game-tooling`, `content-pipelines`, `playtesting`, `game-testing`, `game-publishing`, `live-operations` | Pre-production prototypes, greybox, vertical and horizontal slices, Alpha/Beta milestones, runtime budgets, strike teams, when code goes into the shared core, and studio structure |
| Studio Roles | [studio-roles.md](studio-roles.md) | Universal | `game-production`, `creative-production`, `project-planning`, `playtesting`, `game-testing`, `game-publishing`, `film-production` | Who does what in a game studio, telling neighboring jobs apart, competency teams, and naming who decides |
| Playtesting | [playtesting.md](playtesting.md) | Universal | `tutorial-design`, `game-testing`, `game-production`, `game-tooling`, `user-research`, `usability` | Choosing playtest sessions, leading blind tests, telemetry heatmaps and funnels, reading results, and critiquing unfinished work |
| Game Testing | [game-testing.md](game-testing.md) | Realtime | `playtesting`, `game-production`, `testing`, `debugging`, `game-tooling` | Smoke and fault hunting, live runtime verification vs. static screenshots, bug reporting, automated bots, self-checking test maps, 24-hour soak stability, save recovery, and platform certification |
| Game Law | [game-law.md](game-law.md) | Universal | `age-ratings`, `game-publishing`, `rights-clearance`, `studio-roles` | What of a game is protected, who owns work made together, taking in work from others, and names; words to ask a lawyer with, no legal advice |
| Age Ratings | [age-ratings.md](age-ratings.md) | Universal | `game-law`, `game-publishing`, `privacy`, `ethical-design` | How a game gets its age, what can raise it, and rules on children's data and online safety |
| Game Publishing | [game-publishing.md](game-publishing.md) | Universal | `game-law`, `age-ratings`, `game-production`, `live-operations`, `studio-roles`, `retention-mechanics` | Publisher contracts, pricing and refunds, downloadable content, demos and public tests, store capsules and disclosures, soft launches, post-launch sales, and retirement |
| Live Operations | [live-operations.md](live-operations.md) | Realtime, Distributed | `game-production`, `game-publishing`, `release-engineering`, `observability`, `game-economy`, `game-architecture` | Delta patches, patch-friendly packaging, hotfixes, canary rollouts, seasonal tuning, public test realms, modding APIs, UGC moderation, and sunset preservation |

### Simulation Engine

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Math | [game-math.md](game-math.md) | Realtime, 2D, 3D | `game-physics`, `game-cameras`, `realtime-rendering`, `tilemaps` | Coordinate handedness, transforms, quaternions, springs, splines, analytic SDFs, intersections, and hex math |
| Game Architecture | [game-architecture.md](game-architecture.md) | Realtime | `runtime-performance`, `concurrency`, `realtime-rendering`, `game-production`, `game-tooling` | Fixed timesteps, ECS, data-oriented pools, event buses, type objects, gameplay tags, scripting tiers, engine vs. game layers, extension points, world streaming, residency budgets, and save evolution |
| Game Physics | [game-physics.md](game-physics.md) | Realtime, 2D, 3D | `game-math`, `continuum-physics`, `game-feel`, `racing-mechanics`, `character-animation` | Broad/narrow collision, CCD, sequential impulse/XPBD/Featherstone solvers, discrete rigid-body constraints, and character sweeps |
| Continuum Physics | [continuum-physics.md](continuum-physics.md) | Realtime, 2D, 3D | `game-physics`, `game-math`, `gpu-programming`, `pbr-materials`, `game-vfx` | Eulerian/SPH/FLIP/MPM fluids, wave-buoyancy sync, XPBD/FEM cloth, falling-sand/DEM granular fracture, and aero/hydrodynamics |

### Game AI

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game AI | [game-ai.md](game-ai.md) | Realtime | `game-navigation`, `level-design`, `encounter-design`, `stealth-mechanics`, `horror-mechanics`, `tactics-mechanics`, `game-tooling` | FSM/HFSM, behavior trees, utility AI, GOAP, NPCs vs. bots, believability, perception, squad tactics, AI directors, and learning |
| Game Navigation | [game-navigation.md](game-navigation.md) | Realtime, 2D, 3D | `game-ai`, `level-design`, `game-physics`, `tilemaps` | NavMesh, A*/JPS/HPA*/Theta* pathfinding, flow fields, steering behaviors, RVO/ORCA local avoidance, influence maps, and crowd density |
| Procedural Generation | [procedural-generation.md](procedural-generation.md) | Realtime, 2D, 3D | `roguelike-mechanics`, `level-design`, `tilemaps`, `simulation-systems` | Deterministic noise, WFC, dungeon grammars, expressive range, biome scattering, and terrain erosion |

### Multiplayer

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Multiplayer Design | [multiplayer-design.md](multiplayer-design.md) | Realtime, Distributed | `multiplayer-netcode`, `game-design`, `game-balance`, `game-economy`, `shooter-mechanics`, `live-production`, `social-play` | Co-op verbs, non-verbal pings, revive loops, 1vN balance, anti-snowball pacing, lobbies, spectators, and local/streamed/async vs. networked play (load for shared-state multiplayer; route out-of-band voice chat alone to Social Play) |
| Multiplayer Netcode | [multiplayer-netcode.md](multiplayer-netcode.md) | Realtime, Distributed | `multiplayer-design`, `networking`, `distributed-systems`, `security` | Server authority, prediction/reconciliation, lag compensation, rollback, snapshot delta compression, and anti-cheat (load only when network synchronization or authority is material) |

### Tools Programming

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Tooling | [game-tooling.md](game-tooling.md) | Realtime | `content-pipelines`, `game-architecture`, `game-production`, `playtesting`, `developer-experience`, `testing`, `realtime-rendering` | Immediate-mode live-tuning panels, CVars, annotation pins with capture context (routing comprehension to playtesting, faults to game testing, and asset revision notes to content pipelines), VCS config export, spatial debug gizmos, AI decision logs, telemetry console, replay compatibility, and headless verification bridges |
| Content Pipelines | [content-pipelines.md](content-pipelines.md) | Universal, Realtime, 2D, 3D, Media | `game-tooling`, `3d-asset-pipeline`, `3d-asset-interchange`, `game-architecture`, `build-systems`, `developer-experience`, `creative-production`, `procedural-generation` | Engine-agnostic intermediate schemas, source-to-cooked asset compilers, prefabs, sparse overrides and feature layers, node/table/DSL editors, asset audits, redirects, feature gyms, asset zoos, museum levels, live-link hot reload, and batch contact-sheet feedback loops |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Game Feel Polish | `game-feel`, `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Tightening movement responsiveness, hitstop, camera shake, VFX beats, and tactile audio feedback |
| Competitive Multiplayer Arena | `game-design`, `game-balance`, `game-feel`, `game-input`, `multiplayer-design`, `multiplayer-netcode`, `shooter-mechanics`, `live-operations` | PvP arenas requiring fair netcode, crisp input feel, anti-snowball pacing, and live-ops rigor |
| Game Look Selection | `game-art-styles`, `style-traits`, `imitated-media`, `story-settings`, `hardware-era-looks`, `game-cameras`, `art-direction` | Choosing and briefing a look as separate choices of style, trait, medium, period, and view before concept art or generated pictures |
| In-Engine Cutscene | `cutscene-design`, `directing`, `storyboarding`, `camera-movement`, `screen-acting`, `character-animation`, `video-editing` | Planning, staging, and building a story scene inside a game, including the way into it and back to play |
| Game Pre-Production | `game-design`, `genre-taxonomy`, `creative-production`, `project-planning`, `game-production`, `art-direction`, `concept-art`, `narrative-design`, `level-design`, `storyboarding` | Broader cross-discipline pre-production: design pillars, living style bible, interactive beat boards, riskiest assumptions, backlog flow, and greenlight criteria |
| First Playtest | `game-design`, `game-production`, `playtesting`, `product-discovery` | Running a small initial playable experiment to test a stated experience with a named audience before wider pre-production |
| Holistic Game Direction | `game-design`, `narrative-design`, `art-direction`, `level-design`, `game-ui`, `interactive-audio`, `game-feel` | Checking that story, art, levels, interface, sound, and feel all serve one intended experience |
| Playtest Evening | `playtesting`, `tutorial-design`, `social-play`, `game-balance`, `user-research` | Planning and leading a session with new players, and turning what was seen into changes |
| Fault Hunt | `game-testing`, `testing`, `debugging`, `game-tooling`, `game-production` | Checking a build, reporting faults so that they can be repeated, and proving that a repair holds |
| Release Paperwork | `game-publishing`, `game-law`, `age-ratings`, `rights-clearance`, `privacy` | Preparing contracts, ownership, ratings, and store rules before a game goes public |
| Studio Setup | `studio-roles`, `project-planning`, `creative-production`, `game-production`, `game-law` | Dividing the work, naming who decides, and planning a first project |
| Reusable Game Tooling | `content-pipelines`, `game-tooling`, `game-architecture`, `build-systems`, `developer-experience`, `3d-asset-pipeline`, `3d-asset-interchange` | Building engine-agnostic authoring tools, asset compilers, feature gyms, live-tuning panels, and fast human-agent feedback loops |
