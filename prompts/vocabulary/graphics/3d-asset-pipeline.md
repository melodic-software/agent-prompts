# 3D Asset Pipeline

## Modeling Topology and Mesh Hygiene

- Quads vs. triangles vs. n-gons (subdivision vs. runtime triangulation)
- Subdivision surface (SubD) edge creasing and limit-surface evaluation
- Silhouette-preserving edge flow and contour density allocation
- E-poles (5-edge) and N-poles (3-edge) placement away from creases
- Joint deformation loops (elbows, knees, shoulders, facial orbits)
- Manifold geometry hygiene (eliminating non-manifold edges and lamina faces)
- Zero-area faces, loose vertices, and inverted winding cleanup
- Smoothing groups, hard-edge splits, and face-area weighted normals
- High-poly sculpt-to-retopology vs. automated mesh decimation
- Support loops and chamfered bevels for clean specular highlights
- Consistent real-world metric scale and unit normalization
- Canonical pivot placement (ground-center, hinge-axis, snap-grid corners)
- Frozen transforms and clean coordinate-axis handedness conventions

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
- ORM / RMA channel-packed utility maps (occlusion, roughness, metalness)
- Compact color-palette UV strip sampling for low-memory stylized props
- UV island orientation consistency for anisotropic and directional wear
- Packing density prioritization (hero focal areas over hidden undersides)
- Texel density targets and cross-asset consistency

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

## LODs, Rig Prep, Collision, and Interchange

- Progressive LOD chain authoring (screen-size transition thresholds)
- Octahedral impostor baking (multi-angle billboard cards for distant assets)
- Draw-call and material-slot consolidation (texture atlasing and merge passes)
- Max bone-influence capping per vertex (4-bone / 8-bone skinning budgets)
- Skin-weight normalization and stray-influence pruning
- T-pose vs. A-pose canonical bind-pose ergonomics
- Simplified primitive and convex-hull collision proxies (compound hulls)
- Socket, muzzle, and attachment-point metadata empties
- Automated asset validation gates (polycount, UV bounds, naming, scale)
- Lookdev neutral-HDRI turntable calibration and color-checker validation
- Non-destructive source-to-runtime export pipelines
- Open runtime asset interchange (glTF 2.0 binary and PBR extensions)
- Layered scene-assembly interchange (OpenUSD composition arcs)
- Baked vertex-cache geometry interchange (Alembic point caches)
