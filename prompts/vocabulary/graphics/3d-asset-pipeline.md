# 3D Asset Pipeline

## Modeling Topology and Mesh Hygiene

- Functional blockout (major masses at target scale with working pivots, clearances, and contact points checked for silhouette, motion, and early engine import before final topology, sculpting, or UVs)
- Quads vs. triangles vs. n-gons (subdivision vs. runtime triangulation)
- Subdivision surface (SubD) edge creasing and limit-surface evaluation
- Silhouette-preserving edge flow and contour density allocation
- E-poles (5-edge) and N-poles (3-edge) placement away from creases
- Joint deformation loops (elbows, knees, shoulders, facial orbits)
- Manifold geometry hygiene (eliminating non-manifold edges and lamina faces)
- Zero-area faces, loose vertices, and inverted winding cleanup
- Smoothing groups, hard-edge splits, and face-area weighted normals
- Primary, secondary, and tertiary forms (the order of sculpting: large masses, then folds and features, then fine wrinkles and pores)
- High-poly sculpt-to-retopology vs. automated mesh decimation
- Support loops and chamfered bevels for clean specular highlights
- Consistent real-world metric scale and unit normalization
- Canonical pivot placement (ground-center, hinge-axis, snap-grid corners)
- Frozen transforms and clean coordinate-axis handedness conventions
- Photogrammetry (a textured 3D model computed from many overlapping photographs)

## Code-Driven Procedural Modeling

- Declarative Constructive Solid Geometry (CSG) boolean operation trees
- Profile-driven loft, sweep, lathe, and beveled extrusion operators
- Half-edge and boundary-representation (B-rep) topological mesh kernels
- Implicit-surface cube-grid projection (quad sculpting without pole pinching)
- Seeded parametric asset manifests for deterministic code-built geometry

## UV Packing, Trim Sheets, and Channel Layout

- Strategic UV seam placement along hard edges and occluded contours
- UV angular and area stretch minimization (distortion heatmaps)
- Rectangular UV island straightening for clean mip-aligned packing
- UV shell dilation and mip-safe gutter pixel padding
- Mirrored and overlapping UV stacking (+1 UV tile offset during baking)
- UDIM multi-tile UV layouts
- Dedicated non-overlapping UV2 lightmap layout and chart spacing
- Modular trim sheets (shared architectural moldings, panels, and edges)
- Snap-grid modular environment kits (shared wall, floor, and corner metrics)
- Channel-packed utility maps (ORM, RMA, MRAO: channel order is shader- and spec-specific—for example glTF 2.0 ORM maps red=occlusion, green=roughness, blue=metalness while RMA reorders channels; verify channel mapping, sampling convention, and shader binding)
- Compact color-palette UV strip sampling for low-memory stylized props
- UV island orientation consistency for anisotropic and directional wear
- Packing density prioritization (hero focal areas over hidden undersides)
- Texel density targets and cross-asset consistency
- Vertex painting (color values painted onto a model's corner points, often to blend dirt or wear)

## High-to-Low Map Baking

- Explicit projection cages (averaged envelope rays preventing corner splits)
- Frontal and rear ray-distance clamping (preventing cross-part projection)
- Normal-map skewing mitigation via support geometry and edge splits
- Exploded-mesh and match-by-name isolated sub-part baking
- Normal-map green-channel handedness (+Y up vs. -Y down tangent convention)
- Baked ambient occlusion (AO) and self-occlusion mask generation
- Baked bent-normal maps for dominant unoccluded lighting direction
- Curvature and cavity maps (convex edge wear and crevice grime masks)
- Subsurface thickness maps (inverted-ray transmission thickness baking)
- Material-ID color masks (flat per-part ID bakes for shader masking)
- Object-space position and world-gradient masks (height-based weathering)
- Headless CLI offscreen map and turntable batch baking

## LODs, Rig Prep, Collision, and Interchange

- Geometry roles (render geometry as intended final image source vs. runtime LODs for rendering cost vs. viewport or layout proxies as cheap editing stand-ins vs. collision proxies for physics geometry)
- Progressive LOD chain authoring (screen-size transition thresholds)
- Quadric Error Metrics (QEM) automated mesh decimation with UV-seam preservation
- Pre-export vertex-cache, overdraw, and vertex-fetch triangle reordering
- Octahedral impostor baking (multi-angle billboard cards for distant assets)
- Draw-call and material-slot consolidation (texture atlasing and merge passes)
- Max bone-influence capping per vertex (4-bone / 8-bone skinning budgets)
- Skin-weight normalization and stray-influence pruning
- T-pose vs. A-pose canonical bind-pose ergonomics
- Simplified primitive and convex-hull collision proxies (compound hulls)
- Socket, muzzle, and attachment-point metadata empties
- Automated asset validation gates (polycount, UV bounds, naming, scale)
- Publishing an asset (handing on the checked result of a task for the next step, kept apart from the working file; not the same as publishing a game)
- Revision vs. variant (a changed version that still serves the same use vs. one made for another situation, such as the damaged form of an object; not everybody separates the words this way)
- Non-destructive source-to-runtime export pipelines
- Authoring format vs. delivery format (keeps the data needed for further editing vs. leaves it out, so that the file is small and quick to load)
- KTX2-class supercompressed universal GPU texture packaging
- Content-addressed asset build caches keyed on source, recipe, and tool hashes
- Open runtime asset interchange (glTF 2.0 binary and PBR extensions)
- Layered scene-assembly interchange (OpenUSD composition arcs)
- Baked vertex-cache geometry interchange (Alembic point caches)
- Modular character (a figure built from separate parts, so outfits can be swapped)
