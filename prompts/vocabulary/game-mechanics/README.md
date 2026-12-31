# Game Mechanics

Genre-specific gameplay mechanics spanning action, strategy, simulation, and atmospheric playstyles—combine 1–3 slices with Game Craft foundations to shape or hybridize any game.

## Vocabulary Index

### Action Genres

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Platformer Mechanics | [platformer-mechanics.md](platformer-mechanics.md) | Realtime, 2D, 3D | `game-feel`, `level-design`, `game-cameras`, `tilemaps` | Parametric jump-arc math, wall-jumps, air-dashes, grapples, pogo bounces, drop-throughs, and speedrun cadence |
| Melee Combat | [melee-combat.md](melee-combat.md) | Realtime, 2D, 3D | `game-feel`, `encounter-design`, `character-animation`, `game-vfx` | Combo branches, cancels, launchers, stamina, parries, posture breaks, recovery, melee telegraphs, and stagger mastery |
| Fighting Mechanics | [fighting-mechanics.md](fighting-mechanics.md) | Realtime, 2D, 3D | `game-feel`, `game-input`, `multiplayer-netcode`, `2d-animation` | Footsies, zoning, mixups, frame traps, okizeme, option selects, reversals, meter economy, and stock ring-outs |
| Stealth Mechanics | [stealth-mechanics.md](stealth-mechanics.md) | Realtime, 3D | `game-ai`, `game-navigation`, `level-design`, `spatial-audio`, `light-transport` | Light/sound concealment, disguises, security sabotage, lures, takedowns, body hiding, escalation, and ghost play |
| Rhythm Mechanics | [rhythm-mechanics.md](rhythm-mechanics.md) | Realtime, Media | `audio-dsp`, `interactive-audio`, `game-input`, `game-accessibility` | Audio-clock sync, latency calibration, judgment windows, note primitives, phrasing, groove gauges, and stem muting |

### Shooting

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Shooter Mechanics | [shooter-mechanics.md](shooter-mechanics.md) | Realtime, 2D, 3D | `game-feel`, `game-input`, `multiplayer-netcode`, `spatial-audio` | Hitscan vs. ballistics, recoil/spread, reloads, utility grenades, extraction/zone loops, and bullet-hell graze |

### Progression Genres

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| RPG Systems | [rpg-systems.md](rpg-systems.md) | Realtime | `game-balance`, `game-economy`, `narrative-design`, `game-ui`, `melee-combat` | Primary/derived stats, damage buckets, resistances, classes/trees, active-time/AP/RTwP economies, statuses, and affixes |
| Roguelike Mechanics | [roguelike-mechanics.md](roguelike-mechanics.md) | Realtime | `game-economy`, `procedural-generation`, `card-mechanics`, `rpg-systems` | Permadeath seeds, branching maps, difficulty tiers, 1-of-3 drafts, relics, pacts, and meta-unlocks |
| Card Mechanics | [card-mechanics.md](card-mechanics.md) | Realtime, 2D | `tabletop-design`, `game-design`, `game-economy`, `roguelike-mechanics` | Draw/discard/exhaust zones, thinning, tutoring, curves, tempo, keywords, stacks, formats, and enemy intent |

### Systemic Genres

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Strategy Mechanics | [strategy-mechanics.md](strategy-mechanics.md) | Realtime | `tabletop-design`, `game-balance`, `game-economy`, `game-ai`, `game-navigation`, `tactics-mechanics` | RTS macro/micro, upkeep, tech trees, 4X diplomacy/victory, tower-defense mazing, and auto-battler econ/traits |
| Tactics Mechanics | [tactics-mechanics.md](tactics-mechanics.md) | Realtime, 2D, 3D | `game-ai`, `game-navigation`, `tilemaps`, `game-ui`, `strategy-mechanics` | Square/hex/gridless topologies, AP/IGOUGO/WEGO turns, ZOC, cover, flanking, overwatch, suppression, and morale |
| Simulation Systems | [simulation-systems.md](simulation-systems.md) | Realtime | `game-economy`, `game-ai`, `game-navigation`, `data-visualization`, `tilemaps` | Agent motives, colony hauling, RCI zoning, thermoregulation, structural stability, factory logistics, and logic |
| Racing Mechanics | [racing-mechanics.md](racing-mechanics.md) | Realtime, 3D | `game-physics`, `game-feel`, `game-input`, `interactive-audio` | Slip angles, traction circle, weight transfer, drift boosts, racing lines, pit strategy, wear, and kart items |

### Experiential Genres

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Puzzle Mechanics | [puzzle-mechanics.md](puzzle-mechanics.md) | Realtime, 2D, 3D | `game-design`, `level-design`, `tilemaps`, `game-ui` | Implicit rule teaching, push/pull invariants, deadlocks, undo, circuits, deduction, time loops, bag-based randomization, and match cascades |
| Horror Mechanics | [horror-mechanics.md](horror-mechanics.md) | Realtime, 3D | `level-design`, `spatial-audio`, `light-transport`, `stealth-mechanics` | Dread/horror cadence, sanctuary contrast, scarcity, save friction, persistent stalkers, sanity, and voice cutoff |

### Tabletop Games

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Tabletop Design | [tabletop-design.md](tabletop-design.md) | Universal | `card-mechanics`, `strategy-mechanics`, `game-design`, `game-economy` | Worker placement, action drafting, auction/area-control mechanisms, dice/luck mitigation, table pacing, TTRPG systems, and development and reprints |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| 2D Pixel-Art Platformer | `game-design`, `game-feel`, `level-design`, `platformer-mechanics`, `game-cameras`, `2d-rendering`, `pixel-art`, `tilemaps`, `2d-animation`, `game-vfx` | Tight 2D side-scrolling action-platformers with pixel-art craft and responsive traversal |
| 3D Stylized Melee Adventure | `game-design`, `game-feel`, `level-design`, `encounter-design`, `melee-combat`, `game-cameras`, `stylized-rendering`, `3d-asset-pipeline`, `character-animation`, `game-vfx`, `interactive-audio` | Third-person 3D melee exploration, boss encounters, and expressive non-photorealistic worlds |
| Tactical Roguelite Deckbuilder | `game-design`, `game-ui`, `game-balance`, `game-economy`, `tactics-mechanics`, `roguelike-mechanics`, `card-mechanics`, `procedural-generation` | Grid-based turn-tactical runs driven by card drafting, synergies, and procedural encounters |
| First-Person Stealth Horror | `game-design`, `level-design`, `game-ai`, `game-navigation`, `horror-mechanics`, `stealth-mechanics`, `spatial-audio`, `light-transport` | Atmospheric first-person dread with scarcity, stealth evasion, stalker AI, and spatial sound |
| Colony Automation Sim | `game-design`, `game-economy`, `narrative-design`, `simulation-systems`, `game-ui`, `tilemaps`, `2d-rendering` | Agent-driven colony builders, town sims, and logistics-focused automation games |
