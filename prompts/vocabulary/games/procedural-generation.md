# Procedural Generation

## Procedural Worlds

- Biome / ecotope rules
- Dynamic seasonal and weather-state world blending (interpolating foliage palettes, snow/wetness accumulation, wind intensity, and biome hazards)
- Climate / elevation / moisture maps (Whittaker classification)
- Procedural scattering
- Clumped vs. uniform distribution (most wild plant species grow in clusters with gaps between; Poisson-disc sampling spaces them evenly and loses that pattern)
- Density masks / control maps (a gray picture, painted or computed, sets how much grows, wears, or gets wet at each spot, instead of placing things one by one)
- Slope / altitude filtering
- Per-instance variation / breaking up repetition (small random turns, shifts, sizes, tints, and start times, so copies do not look stamped or move in step)
- Space colonization (tree growth)
- Recursive branching models
- Phyllotaxis (spiral packing of petals, seeds, and leaves)
- Procedural leaf venation
- Heightfield / heightmap (one height per point of a flat grid; cheap for terrain or water, but it cannot form caves, overhangs, or curling waves)
- Terracing (a height map is cut to a few levels, so smooth hills become flat steps, mesas, or fields that are also easy to walk and build on)
- Digital elevation model / DEM (measured heights of real ground on a grid, a base for believable terrain; some include trees and buildings; check the license)
- Vertical exaggeration (heights are enlarged but widths are not, so land looks steeper and more dramatic than it is; state the factor where accuracy matters)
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
- Prefab, two meanings (in generated levels, a hand-made room or area, also called a vault, vs. in engines, a template whose copies follow its edits)
- Graph-based dungeon grammars
- Mission-graph vs. space-graph separation (lock-and-key decoupling)
- Voronoi and Delaunay dual graphs for region and road topology
- Cellular automata (cave / organic layouts)
- Drunken walk / random walkers
- Perlin worms (a digging point moves on while smooth noise steers it, which carves long, winding, connected tunnels instead of scattered hollow pockets)
- Constraint-based level layout
- Rule-based layout solving (each kind of object lists where it may stand and what it must be near; a solver adds objects one by one, so rooms fill up sensibly)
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
- Online vs. offline generation / runtime vs. design-time (built while people play, for endless variety and little storage, vs. made ahead, so it can be checked and fixed)
- Grammar / Markov procedural text generation
- AI-generated vs. procedural content (made by a model trained on data vs. by an algorithm without training data; stores can treat them differently)

## Procedural Noise

- Seeded deterministic PRNG (one starting number fixes every random choice after it, so the same seed and version rebuild the same world; log it to repeat a bug)
- Hash-based stateless noise
- Seed hierarchies
- Perlin gradient noise
- Simplex noise
- Cellular / Worley / Voronoi noise
- Fractal noise / fractal Brownian motion / fBm (copies of one noise, each finer and fainter, are added up, so clouds or mountains get both large shapes and small detail)
- Self-similarity / fractal structure (parts look like the whole at many sizes, as in coasts, trees, and clouds; ask for it where one thing is seen near and far)
- Ridged multifractal noise
- Billow noise
- Domain warping
- Spatially varying parameter (noise or a painted map gives each spot its own strength, thickness, or timing, so things break, melt, or wear unevenly, as in life)
- Blue noise
- Poisson-disc sampling
- Mitchell's best-candidate sampling
- Stratified / jittered grid sampling
