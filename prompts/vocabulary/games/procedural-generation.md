# Procedural Generation

## Procedural Worlds

- Biome / ecotope rules
- Dynamic seasonal and weather-state world blending (interpolating foliage palettes, snow/wetness accumulation, wind intensity, and biome hazards)
- Climate / elevation / moisture maps (Whittaker classification)
- Procedural scattering
- Clumped vs. uniform distribution (most wild plant species grow in clusters with gaps between; Poisson-disc sampling spaces them evenly and loses that pattern)
- Density masks
- Slope / altitude filtering
- Per-instance variation / breaking up repetition (small random turns, shifts, sizes, tints, and start times, so copies do not look stamped or move in step)
- Space colonization (tree growth)
- Recursive branching models
- Phyllotaxis (spiral packing of petals, seeds, and leaves)
- Procedural leaf venation
- Heightfield / heightmap (one height per point of a flat grid; cheap for terrain or water, but it cannot form caves, overhangs, or curling waves)
- Digital elevation model / DEM (measured heights of real ground on a grid, a base for believable terrain; some include trees and buildings; check the license)
- Signed distance field / SDF voxel terrain
- Marching Cubes and Dual Contouring isosurface extraction
- Hydraulic erosion
- Thermal erosion
- Hydrology / river carving
- Watershed drainage
- Chunk seam stitching / border blending
- Procedural road and settlement networks

## Structural Generation

- Wave Function Collapse / WFC
- Model synthesis
- Arc consistency / constraint propagation
- Binary space partitioning / BSP
- Room-and-corridor dungeon layouts
- Graph-based dungeon grammars
- Mission-graph vs. space-graph separation (lock-and-key decoupling)
- Voronoi and Delaunay dual graphs for region and road topology
- Cellular automata (cave / organic layouts)
- Drunken walk / random walkers
- Constraint-based level layout
- Playability / reachability verification
- Critical-path guarantees
- Shape grammars
- L-systems
- Parametric rule expansion
- World-space stateless seamless tiling (coordinate-driven joins without neighbor state)
- SDF-CSG procedural prop and hard-surface asset assembly
- Half-edge topological extrusion grammars for architectural and prop shells
- Seeded parametric prop variation sweeps across silhouette and detail dimensions
- Empirical distribution (how often each variant occurs in real records or photos; its shares serve as weights for random picks, not guessed or equal odds)
- Generative space / expressive range analysis
- 10,000 bowls of oatmeal problem (endless results differ in detail yet feel the same; aim for a few that people can tell apart and remember)
- Mixed-initiative procedural generation
- Grammar / Markov procedural text generation

## Procedural Noise

- Seeded deterministic PRNG
- Hash-based stateless noise
- Seed hierarchies
- Perlin gradient noise
- Simplex noise
- Cellular / Worley / Voronoi noise
- Fractal noise / fractal Brownian motion / fBm (copies of one noise, each finer and fainter, are added up, so clouds or mountains get both large shapes and small detail)
- Ridged multifractal noise
- Billow noise
- Domain warping
- Blue noise
- Poisson-disc sampling
- Mitchell's best-candidate sampling
- Stratified / jittered grid sampling
