# 3D Asset Pipeline

## Modeling Topology

- Functional blockout (major masses at target scale with working pivots, clearances, and contact points checked for silhouette, motion, and early engine import before final topology, sculpting, or UVs)
- Quads vs. triangles vs. n-gons (subdivision vs. runtime triangulation)
- Subdivision surface / SubD edge creasing and limit-surface evaluation
- Silhouette-preserving edge flow and contour density allocation
- E-poles and N-poles placement away from creases (5-edge vs. 3-edge vertices)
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

## Procedural Modeling

- Declarative Constructive Solid Geometry / CSG boolean operation trees
- Profile-driven loft, sweep, lathe, and beveled extrusion operators
- Half-edge and boundary-representation / B-rep topological mesh kernels
- Implicit-surface cube-grid projection (quad sculpting without pole pinching)
- Seeded parametric asset manifests for deterministic code-built geometry

## UV Layout

- Strategic UV seam placement along hard edges and occluded contours
- UV angular and area stretch minimization (distortion heatmaps)
- Rectangular UV island straightening for clean mip-aligned packing
- UV shell dilation and mip-safe gutter pixel padding
- Mirrored and overlapping UV stacking (+1 UV tile offset during baking)
- UDIM multi-tile UV layouts
- Primary UV0 vs. non-overlapping secondary UV1 lightmap sets (tiling material coordinates vs. zero-overlap baked lighting charts)
- UV island orientation consistency for anisotropic and directional wear
- Packing density prioritization (hero focal areas over hidden undersides)
- Texel density targets and cross-asset consistency

## Surface Channel Layout

- Modular trim sheets (shared architectural moldings, panels, and edges)
- Snap-grid modular environment kits (shared wall, floor, and corner metrics)
- Channel-packed utility maps (ORM, RMA, MRAO: channel order is shader- and spec-specific—for example glTF 2.0 ORM maps red=occlusion, green=roughness, blue=metalness while RMA reorders channels; verify channel mapping, sampling convention, and shader binding)
- Compact color-palette UV strip sampling for low-memory stylized props
- Vertex painting (color values painted onto a model's corner points, often to blend dirt or wear)
- Vertex color RGBA channel packing (storing independent blend weights, foliage wind phase, ambient occlusion, or wear masks per vertex channel)

## High-to-Low Map Baking

- Explicit projection cages (averaged envelope rays preventing corner splits)
- Frontal and rear ray-distance clamping (preventing cross-part projection)
- Normal-map skewing mitigation via support geometry and edge splits
- Exploded-mesh and match-by-name isolated sub-part baking
- Normal-map green-channel handedness (+Y up vs. -Y down tangent convention)
- Baked ambient occlusion / AO and self-occlusion mask generation
- Baked bent-normal maps for dominant unoccluded lighting direction
- Curvature and cavity maps (convex edge wear and crevice grime masks)
- Subsurface thickness maps (inverted-ray transmission thickness baking)
- Material-ID color masks (flat per-part ID bakes for shader masking)
- Object-space position and world-gradient masks (height-based weathering)
- Headless CLI offscreen map and turntable batch baking
