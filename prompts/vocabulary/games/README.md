# Games and Simulation

Game craft, engine architecture, and genre-specific mechanics ordered macro to micro. Start with universal Core Craft and Engine and Systems slices, then combine 1–3 Genre Mechanics slices to match or hybridize any game.

## Vocabulary Index

### Core Craft

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Design | [game-design.md](game-design.md) | Universal | `game-genres`, `game-feel`, `level-design`, `behavioral-design` | Core/meta loops, flow, agency, depth vs. complexity, feedback loops, counterplay, and pacing |
| Game Genres | [game-genres.md](game-genres.md) | Universal | `game-design`, `platformer-mechanics`, `rpg-systems`, `roguelike-mechanics` | Genre/subgenre taxonomy, hybrid fusion framing, and routing to specialized genre slices |
| Game Feel | [game-feel.md](game-feel.md) | Universal | `game-input`, `game-cameras`, `game-vfx`, `interactive-audio` | Movement forgiveness, hitstop, screen shake, frame data, knockback, and tactile feedback juice |
| Level Design | [level-design.md](level-design.md) | Universal | `game-design`, `game-cameras`, `tilemaps`, `platformer-mechanics` | Blockout metrics, golden path, locks/valves, sightlines, landmarks, encounter spaces, and environmental storytelling |
| Narrative Design | [narrative-design.md](narrative-design.md) | Universal | `game-design`, `level-design`, `ux-writing`, `internationalization` | Branching/foldback structures, storylets, ludonarrative harmony, barks, quest states, and VO/localization |
| Game UI | [game-ui.md](game-ui.md) | Universal | `visual-hierarchy`, `interaction`, `ui-states`, `game-accessibility` | Diegetic/spatial/meta HUDs, 10-foot legibility, D-pad focus graphs, radial menus, inventory, and combat plates |
| Game Accessibility | [game-accessibility.md](game-accessibility.md) | Universal | `accessibility`, `game-ui`, `game-input`, `xr-rendering` | Visual contrast/captions, remapping, toggle-vs-hold, assist sliders, vestibular comfort, and cognitive options |
| Game Economy | [game-economy.md](game-economy.md) | Universal | `game-design`, `rpg-systems`, `roguelike-mechanics`, `simulation-systems` | Faucets/sinks, inflation control, scaling curves, PRD/pity loot, balance soaks, and skill ratings |
| Game Input | [game-input.md](game-input.md) | Universal | `game-feel`, `game-accessibility`, `interaction`, `fighting-mechanics` | Action contexts, chords, hot-swap stability, raw mouse, deadzones, gyro, touch, and haptics |
| Game Production | [game-production.md](game-production.md) | Universal | `game-architecture`, `testing`, `release-engineering`, `observability` | Vertical slices, budgets, blind playtesting, telemetry heatmaps, soak/replay QA, and live-ops safety |

### Engine and Systems

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Math | [game-math.md](game-math.md) | Universal | `game-physics`, `game-cameras`, `realtime-rendering`, `tilemaps` | Coordinate handedness, transforms, quaternions, springs, splines, analytic SDFs, intersections, and hex math |
| Game Architecture | [game-architecture.md](game-architecture.md) | Universal | `runtime-performance`, `concurrency`, `realtime-rendering`, `game-production` | Fixed timesteps, ECS, data-oriented pools, event buses, world streaming, residency budgets, and save migration |
| Game Physics | [game-physics.md](game-physics.md) | Universal | `game-math`, `game-feel`, `racing-mechanics`, `character-animation` | Broad/narrow collision, CCD, impulse/XPBD solvers, joints, soft bodies, fluids, and character sweeps |
| Game AI | [game-ai.md](game-ai.md) | Universal | `level-design`, `stealth-mechanics`, `tactics-mechanics`, `horror-mechanics` | FSM/HFSM, behavior trees, utility AI, GOAP, perception, NavMesh, flow fields, and local avoidance |
| Procedural Generation | [procedural-generation.md](procedural-generation.md) | Universal | `roguelike-mechanics`, `level-design`, `tilemaps`, `survival-mechanics` | Deterministic noise, WFC, dungeon grammars, expressive range, biome scattering, erosion, and credit spawners |

### Multiplayer

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Multiplayer Design | [multiplayer-design.md](multiplayer-design.md) | Multiplayer | `multiplayer-netcode`, `game-design`, `game-economy`, `shooter-mechanics` | Co-op verbs, non-verbal pings, revive loops, 1vN balance, anti-snowball pacing, lobbies, and spectators |
| Multiplayer Netcode | [multiplayer-netcode.md](multiplayer-netcode.md) | Multiplayer | `multiplayer-design`, `networking`, `distributed-systems`, `security` | Server authority, prediction/reconciliation, lag compensation, rollback, snapshot delta compression, and anti-cheat |

### Genre Mechanics

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Platformer Mechanics | [platformer-mechanics.md](platformer-mechanics.md) | Genre | `game-feel`, `level-design`, `game-cameras`, `tilemaps` | Wall-jumps, air-dashes, grapples, pogo bounces, platform/hazard archetypes, ability locks, and speedrun cadence |
| Melee Combat | [melee-combat.md](melee-combat.md) | Genre | `game-feel`, `character-animation`, `game-vfx`, `interactive-audio` | Combo branches, cancels, launchers, stamina, parries, posture breaks, rally recovery, telegraphs, and boss phases |
| Fighting Mechanics | [fighting-mechanics.md](fighting-mechanics.md) | Genre | `game-feel`, `game-input`, `multiplayer-netcode`, `2d-animation` | Footsies, zoning, mixups, frame traps, okizeme, option selects, reversals, meter economy, and stock ring-outs |
| Shooter Mechanics | [shooter-mechanics.md](shooter-mechanics.md) | Genre | `game-feel`, `game-input`, `multiplayer-netcode`, `spatial-audio` | Hitscan vs. ballistics, recoil/spread, reloads, utility grenades, extraction/zone loops, and bullet-hell graze |
| RPG Systems | [rpg-systems.md](rpg-systems.md) | Genre | `game-economy`, `narrative-design`, `game-ui`, `melee-combat` | Primary/derived stats, damage buckets, resistances, classes/trees, ATB/AP/RTwP economies, statuses, and affixes |
| Roguelike Mechanics | [roguelike-mechanics.md](roguelike-mechanics.md) | Genre | `game-economy`, `procedural-generation`, `card-deckbuilding`, `rpg-systems` | Permadeath seeds, branching maps, ascension modifiers, 1-of-3 drafts, relics, cursed boons, and meta-unlocks |
| Strategy Mechanics | [strategy-mechanics.md](strategy-mechanics.md) | Genre | `game-economy`, `game-ai`, `game-ui`, `tactics-mechanics` | RTS macro/micro, upkeep, tech trees, 4X diplomacy/victory, tower-defense mazing, and auto-battler econ/traits |
| Tactics Mechanics | [tactics-mechanics.md](tactics-mechanics.md) | Genre | `game-ai`, `tilemaps`, `game-ui`, `strategy-mechanics` | Square/hex/gridless topologies, AP/IGOUGO/WEGO turns, ZOC, cover, flanking, overwatch, suppression, and morale |
| Card and Deckbuilding | [card-deckbuilding.md](card-deckbuilding.md) | Genre | `game-design`, `game-economy`, `roguelike-mechanics`, `game-ui` | Draw/discard/exhaust zones, thinning, tutoring, curves, tempo, keywords, stacks, formats, and enemy intent |
| Simulation Systems | [simulation-systems.md](simulation-systems.md) | Genre | `game-economy`, `game-ai`, `data-visualization`, `tilemaps` | Agent motives, colony hauling, RCI zoning, utilities, traffic, factory belts/IPM throughput, blueprints, and logic |
| Survival Mechanics | [survival-mechanics.md](survival-mechanics.md) | Genre | `game-economy`, `procedural-generation`, `horror-mechanics`, `game-ui` | Hunger/thirst/thermoregulation, spoilage, encumbrance, tool tiers, snap-grid base stability, raids, and corpse runs |
| Puzzle Mechanics | [puzzle-mechanics.md](puzzle-mechanics.md) | Genre | `game-design`, `level-design`, `tilemaps`, `game-ui` | Implicit rule teaching, push/pull invariants, deadlocks, undo, circuits, deduction, time loops, and 7-bag cascades |
| Stealth Mechanics | [stealth-mechanics.md](stealth-mechanics.md) | Genre | `game-ai`, `level-design`, `spatial-audio`, `light-transport` | Light/sound concealment, disguises, security sabotage, lures, takedowns, body hiding, escalation, and ghost play |
| Horror Mechanics | [horror-mechanics.md](horror-mechanics.md) | Genre | `level-design`, `spatial-audio`, `light-transport`, `stealth-mechanics` | Dread/terror cadence, sanctuary contrast, scarcity, save friction, persistent stalkers, sanity, and voice cutoff |
| Racing Mechanics | [racing-mechanics.md](racing-mechanics.md) | Genre | `game-physics`, `game-feel`, `game-input`, `interactive-audio` | Slip angles, traction circle, weight transfer, drift boosts, racing lines, pit strategy, wear, and kart items |
| Rhythm Mechanics | [rhythm-mechanics.md](rhythm-mechanics.md) | Genre | `audio-dsp`, `interactive-audio`, `game-input`, `game-accessibility` | Audio-clock sync, latency calibration, judgment windows, note primitives, phrasing, groove gauges, and stem muting |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| 2D Precision Pixel-Art Platformer | `game-design`, `game-feel`, `level-design`, `platformer-mechanics`, `game-cameras`, `2d-rendering`, `pixel-art`, `tilemaps`, `2d-animation`, `game-vfx` | Tight 2D side-scrolling action-platformers with pixel-art craft and responsive traversal |
| 3D Stylized Action Adventure | `game-design`, `game-feel`, `level-design`, `melee-combat`, `game-cameras`, `stylized-rendering`, `3d-asset-pipeline`, `character-animation`, `game-vfx`, `interactive-audio` | Third-person 3D melee exploration and expressive non-photorealistic worlds |
| Tactical Roguelite Deckbuilder | `game-design`, `game-ui`, `game-economy`, `tactics-mechanics`, `roguelike-mechanics`, `card-deckbuilding`, `procedural-generation` | Grid-based turn-tactical runs driven by card drafting, synergies, and procedural encounters |
| First-Person Survival Horror | `game-design`, `level-design`, `game-ai`, `horror-mechanics`, `stealth-mechanics`, `survival-mechanics`, `spatial-audio`, `light-transport` | Atmospheric first-person dread with scarcity, stealth evasion, stalker AI, and spatial sound |
| Cozy Colony and Factory Sim | `game-design`, `game-economy`, `narrative-design`, `simulation-systems`, `game-ui`, `tilemaps`, `2d-rendering` | Agent-driven colony builders, town sims, and logistics-focused automation games |
| Competitive Multiplayer Action | `game-design`, `game-feel`, `game-input`, `multiplayer-design`, `multiplayer-netcode`, `shooter-mechanics`, `game-production` | High-stakes PvP shooters and action arenas requiring fair netcode, feel, and live-ops rigor |
