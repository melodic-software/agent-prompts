# Game UI

## HUD Ergonomics

- Non-diegetic HUD (screen-space overlay)
- Diegetic UI (in-world physical readouts)
- Spatial UI (world-anchored floating signifiers)
- Meta UI (part of the story but drawn flat on the screen, not placed in the world, such as blood splatter for wounds or the hero's phone)
- Diegetic-to-non-diegetic register consistency (unifying typography, iconography, color coding, and motion grammar across in-world and screen-space layers)
- In-world state replacement (conveying health, ammo, cooldowns, or threats through physical world cues instead of redundant HUD meters)
- Fictional user interface / FUI (an invented screen or hologram that helps tell a story; fix each gesture and what it does before animating the graphics)
- Dynamic / contextual HUD auto-hide
- Minimalist and HUD-less toggle modes
- 10-foot UI legibility (living-room viewing scale)
- Overscan, action-safe, and title-safe margins
- Aspect-ratio scaling and ultrawide HUD anchoring
- Display notch and cutout safe-zone padding
- Peripheral glanceability for high-frequency gauges
- Visual clutter budgeting and priority fading
- Resolution-independent vector and SDF iconography
- Sub-pixel UI sharpness and crisp stroke contrast
- Base resolution / reference resolution (the screen size for which menus are designed; all others are scaled from it)
- Minimum text height (the smallest allowed letter size in pixels, at a stated resolution)

## Screen Layout Archetypes

- Score and lives as plain text on the game's own background (no panel or frame behind them)
- Solid panel for status only (the scene stops at its edge and nothing in it can be clicked)
- Status bar with a reacting face (health and ammunition beside a portrait that shows damage)
- Small play window inside a decorated frame (stone, wood, or metal borders hold the buttons and portraits)
- Cockpit view (window struts and instruments of a vehicle surround the picture)
- Real-time strategy bottom panel (minimap, facts about the selected unit, and order buttons in one fixed strip)
- Toolbar with movable tool windows (small picture buttons open closable windows while the world behind keeps moving)
- Icons of placeable things at the screen edge (drag one into the scene and it becomes the real object)
- Verb-object interface (choose a listed action, then point at a thing in the scene or inventory, to build a command)
- Verb selection menu (choose the whole command from a fixed list, without pointing or typing; found in Japanese adventure games)
- Windowed command menus (plain bordered boxes of words that open one from another, common in console role-playing games)
- Character sprites in dialogue scenes (a drawn figure stands over the background and changes face or pose as the talk goes on)
- NVL style vs. ADV style (many lines of text cover the whole screen vs. one line at a time in a box at the bottom)
- Menus designed like posters (for example slanted type, few strong colors, or posed figures)
- Note highway vs. hit circles (notes scroll along lanes to a strike line vs. rings close in on circles placed anywhere on the screen)

## Menu Navigation

- Spatial D-pad / directional focus-graph navigation
- Focus memory and deterministic focus restoration
- Wrap-around vs. clamped grid focus rules
- Virtual pointer navigation with snap magnetism
- Radial command wheels and slice dead-zones
- Hotbars, quick-slots, and weapon-wheel time dilation
- Contextual interaction prompts (world-pinned badges)
- Hold-to-confirm destructive action rings
- Double-confirm input lockout preventing accidental rapid presses
- Dynamic input-glyph switching (keyboard, gamepad, touch)
- Nested tab and bumper pagination flows
- Quick-compare tooltips and side-by-side stat diffs
- Nested tooltip pinning and lock-to-inspect drilldown
- Inventory grids, slot sorting, and filter chips
- Size-based grid inventory vs. one-slot-per-item inventory (items cover cells by size and must be packed vs. every item takes one cell)
- Loadout presets and one-button equip flows
- Crafting recipe trees and pinned ingredient trackers

## Gameplay Indicators

- Dynamic reticles and spread / bloom indicators
- Hit-markers, critical-hit confirmations, and kill ticks
- Directional damage indicators and threat arcs
- Floating combat text / FCT stacking and decluttering
- Overhead health plates, poise bars, and status icons
- Boss health bars and phase-threshold notches
- Cooldown sweeps, resource-pip gauges, and charge meters
- Off-screen objective and teammate edge indicators
- Minimap modes (rotating vs. north-locked, zoom tiers)
- Top-bar compass ribbons and distance readouts
- World-map fog-of-war, filters, and custom pins
- Contextual world-ping wheels and squad markers
- Quest trackers and collapsible objective pins
- Detective vision (the place turns dull while people and clues glow, often through walls)
- Loot beams, rarity color-plus-shape signifiers, and pickup tickers
