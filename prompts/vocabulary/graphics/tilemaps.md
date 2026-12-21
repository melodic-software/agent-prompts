# Tilemaps

## Grid Topologies and Spatial Footprints

- Orthogonal square tile grids
- Isometric diamond tilemaps (rotated grid coordinate projection)
- Isometric staggered tilemaps (odd/even row-shifted packing)
- Oblique top-down wall-height and cliff-face tile facades
- Pointy-top vs. flat-top hexagonal tilemap layouts
- Multi-elevation stacked tile layers and cliff bridges
- Multi-tile prop footprints and anchor-cell origin indexing
- Half-tile and sub-tile decorative offset placement
- Infinite and wrap-around (toroidal) tilemap boundaries
- Sparse hash-chunk maps vs. dense flat-array tile grids
- Tile-to-world and world-to-tile coordinate snapping

## Autotiling, Wang Sets, and Tileset Authoring

- 4-bit cardinal bitmask autotiling (16-tile layout)
- 8-bit corner-gated bitmask autotiling (47-tile blob layout)
- Dual-grid offset autotiling (15/16-tile half-cell shifted mesh)
- Edge-matched and corner-matched Wang tile sets
- Multi-terrain transition priority rules and corner blending
- Weighted random tile variants (repetition-breaking probability tables)
- Rule-based decorative scatter overlays (grass tufts, cracks, decals)
- Animated tile frame sequences with synchronized or phase-offset clocks
- Edge-extruded tileset gutter padding (anti-bleed tile borders)
- Tile flip and 90-degree rotation transform flags (D4 symmetry reuse)
- Modular room-stamp and prefab tile templates
- Autotile neighbor-mask caching vs. live neighborhood queries
- Tileset palette-indexed biome swapping

## Layers, Chunking, and GPU Tilemap Rendering

- Semantic tile layers (ground, transition, wall, overhead canopy, collision)
- Overhead canopy fade and player-occlusion layer sorting
- Fixed-size tile chunks (16x16 / 32x32) for frustum culling and streaming
- Dirty-chunk flagging and incremental vertex-buffer rebuilds
- GPU lookup-table (LUT) fragment-shader tilemap rendering
- Single-quad instanced tile chunks with index-texture indirection
- Seam-free tile UV clamping and sub-pixel crack elimination
- Per-tile tint, wetness, and ambient-occlusion vertex attributes
- Baked chunk shadow-caster merged outlines
- Parallax tilemap background layers
- Runtime chunk pooling and memory-bounded streaming rings
- Static chunk atlas caching for low-churn background layers

## Tile Collision, Slopes, and Runtime Mutation

- Greedy-meshed merged collision rectangles (convex hull reduction)
- Internal ghost-vertex seam prevention between adjacent solid tiles
- One-way pass-through tile platforms and drop-through clearance
- Slope height-column lookup tables (45-degree and 2:1 gentle ramps)
- Tile-edge normal assignment for wall-slide and ceiling slopes
- Destructible terrain bitmask re-evaluation on neighboring cells
- Runtime tile-modification propagation (water, fire, structural support)
- Compact per-tile metadata tables (surface material, friction, hazard flags)
- Bitset occupancy grids for fast solid, liquid, and visibility queries
- Cellular tile damage states and cracked-stage overlays
- Dynamic tile-to-entity conversion (falling blocks, collapsing floors)
- Tile-aligned trigger cells and spawn-region markers
