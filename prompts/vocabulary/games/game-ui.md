# Game UI

## HUD Taxonomy and Screen Ergonomics

- Non-diegetic HUD (screen-space overlay)
- Diegetic UI (in-world physical readouts)
- Spatial UI (world-anchored floating signifiers)
- Meta UI (full-screen sensory overlays)
- Diegetic-to-non-diegetic register consistency (unifying typography, iconography, color coding, and motion grammar across in-world and screen-space layers)
- In-world state replacement (conveying health, ammo, cooldowns, or threats through physical world cues instead of redundant HUD meters)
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

## Screen Layout Archetypes

- Arcade score line (one or two rows of plain capitals and spare lives on the ground of the game itself)
- Plain status panel (a solid strip that is only read; the place ends at its edge)
- Status bar with a reacting face (health and ammunition beside a portrait that shows damage)
- Ornate framed viewport (the place is a small window in a larger stone, wood, or metal board of buttons)
- Cockpit frame (window struts and instruments of a vehicle surround the view)
- Command bar with minimap (a thick fixed frame with unit facts and order buttons)
- Toolbar with movable tool windows (small picture buttons open closable windows while the world behind keeps moving)
- Parts tray (small pictures at the edge are dragged into the world and become the real object)
- Verb panel (listed actions and carried things below the scene form a sentence)
- Command-list screen (still picture, word list, and text field in fixed compartments)
- Framed window menus (plain bordered boxes of words opening one from another)
- Standing dialogue portraits (a waist-up person by a text box; only the face or pose changes)
- Full-page text over the picture (whole paragraphs cover the darkened scene)
- Poster-like menus (every screen composed with slanted type, few loud colors, and posed figures)
- Note highway vs. scattered beat targets (lanes running to one line vs. closing rings anywhere)
- Detective vision (the place turns dull while people and clues glow, often through walls)
- Size-packed vs. one-slot-per-thing bags (a rifle fills a long row vs. every thing takes one square)

## Navigation, Input Parity, and Menu Controls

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
- Loadout presets and one-button equip flows
- Crafting recipe trees and pinned ingredient trackers

## Combat Feedback, Wayfinding, and World Markers

- Dynamic reticles and spread / bloom indicators
- Hit-markers, critical-hit confirmations, and kill ticks
- Directional damage indicators and threat arcs
- Floating combat text (FCT) stacking and decluttering
- Overhead health plates, poise bars, and status icons
- Boss health bars and phase-threshold notches
- Cooldown sweeps, resource-pip gauges, and charge meters
- Off-screen objective and teammate edge indicators
- Minimap modes (rotating vs. north-locked, zoom tiers)
- Top-bar compass ribbons and distance readouts
- World-map fog-of-war, filters, and custom pins
- Contextual world-ping wheels and squad markers
- Quest trackers and collapsible objective pins
- Loot beams, rarity color-plus-shape signifiers, and pickup tickers

## Frontend Shell and Session Flows

- Attract screen and title-screen entry
- Profile selection and press-any-button device binding
- Save-slot manager (timestamps, thumbnails, progression summary)
- Main-menu continuity (resume-first hierarchy)
- Pause menu, quick-restart, and photo-mode entry
- Settings taxonomy (graphics, audio, controls, accessibility)
- Live-preview settings widgets and safe revert timers
- Pre-match lobby, readiness toggles, and loadout staging
- Loading screens (tips, lore cards, interactive continuity)
- Post-match / end-of-run breakdown and progression summary
- Modal confirmation discipline (quit-to-menu vs. quit-to-desktop)
- Achievement, unlock, and toast notification queues
- In-game encyclopedia, control-scheme diagram, and tutorial archive
