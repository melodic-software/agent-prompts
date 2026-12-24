# Layout

## Spatial Scale

- Macro vs. micro whitespace (negative space)
- Inner-vs.-outer spacing rule (child gaps tighter than container padding and outer margins)
- Modular 4-point and 8-point spatial scale
- Spatial cadence (block-axis module intervals)
- Optical padding compensation
- Content max-width constraints
- Above-the-fold framing (initial-viewport entry with scroll-continuation cue)
- Information density calibration
- Composable layout primitives (stack, cluster, sidebar, switcher, cover, reel)
- Writing-mode-agnostic logical box geometry (inline/block sizing and insets)

## Grid Systems

- Column grid
- Modular grid
- Manuscript grid
- Hierarchical grid
- Compound grid
- Baseline grid (cross-column horizontal alignment)
- Bento grid (asymmetric multi-span card matrix)
- Margins, gutters, flowlines, hanglines, and spatial zones
- Subgrid nested-track alignment
- Masonry / single-axis lane packing (waterfall track packing)
- Full-bleed breakout grid tracks (edge-to-edge rails inside constrained columns)
- Multi-column flow and fragmentation control (column balancing and unbreakable blocks)

## Intrinsic Responsiveness

- Fluid sizing
- Intrinsic sizing (content-out vs. viewport-in)
- Container-aware responsiveness
- Container query units and scroll-state queries (container-relative sizing; stuck, snapped, and overflowing states)
- Responsive breakpoint ladders
- Mobile-first vs. desktop-dense ergonomics
- Thumb-zone reach framing (bottom-anchored primary actions on handhelds)
- Adaptive navigation transformations
- Art-directed object framing and focal-point cropping (preserving subject focus across aspect ratios)
- Aspect-ratio reservation
- Scrollbar-gutter reservation (preventing horizontal reflow when scrollbars appear)
- Small, large, and dynamic viewport units (`svh`/`lvh`/`dvh` and logical `svb`/`dvb`)
- Sticky vs. fixed positioning
- Stacking-context isolation and top-layer promotion
- Scroll-padding and scroll-margin offsets (clearing sticky chrome on anchor jump and keyboard focus)
- Safe areas, notches, and viewport insets
- Virtual keyboard and foldable viewport segments (interactive-widget resizing and hinge-aware multi-pane avoidance)

## Multi-Surface Patterns

- Compact, comfortable, and spacious density modes
- List–detail (master–detail) layout
- Split-pane layout
- Supporting-pane and inspector-drawer shells
- Fixed vs. intrinsic table column sizing
- Sticky headers and pinned lead columns
- Progressive column priority (responsive table stacking/folding)
- Horizontal-overflow containment
