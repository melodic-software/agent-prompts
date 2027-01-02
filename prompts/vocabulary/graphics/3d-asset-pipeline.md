# 3D Asset Pipeline

## Modeling Topology

- Functional blockout (target-scale masses with pivots, clearances, and contacts checked for silhouette, motion, and import before final topology, sculpt, or UVs)
- Hard-surface vs. organic modeling (rigid things with crisp edges and panel lines, such as machines, vs. flowing forms, such as bodies and plants, often sculpted; say which)
- Base mesh (a clean, plain model reshaped into many characters; if its points only move, none added or removed, they can share a rig and texture layout)
- Mirror modeling and symmetry breaking (one half is built and reflected, which saves work; add scars, wear, or uneven detail where the match shows)
- Quads vs. triangles vs. n-gons (subdivision vs. runtime triangulation)
- Subdivision surface / SubD, edge creasing, and limit-surface evaluation (each split rounds a coarse model toward one smooth limit shape, which can also be computed directly; creases keep edges sharp)
- Polygonal silhouette (too few polygons turn a curved outline into straight segments that smooth shading cannot hide; put edge loops and polygons along the outline)
- E-poles and N-poles placement away from creases (5-edge vs. 3-edge vertices)
- Joint deformation loops (elbows, knees, shoulders, facial orbits)
- Manifold geometry hygiene (eliminating non-manifold edges and lamina faces)
- Zero-area faces, loose vertices, and inverted winding cleanup
- Cap / capping a cut (a sliced model is a hollow shell, so the hole is closed with new faces on both halves, given the look of the inside)
- Smoothing groups, hard-edge splits, and face-area weighted normals
- Primary, secondary, and tertiary forms (the order of sculpting: large masses, then folds and features, then fine wrinkles and pores)
- High-poly sculpt-to-retopology vs. auto-remeshing for base game meshes
- Retopology vs. decimation (a clean new surface laid over a dense or messy one vs. triangles merely removed by a program, which leaves an unplanned edge flow)
- Soft selection / proportional editing (moving a few points pulls their neighbors along, less with distance; state the falloff radius to avoid spikes)
- Attribute transfer (copies colors, normals, or texture coordinates from the nearest points of one model to another, such as to restore what a remesh dropped)
- Beveled edges (few real edges are razor-sharp; a bevel, or support loops on a subdivided model, catches a line of light; models without one often look fake)
- Real-world scale and unit normalization (every model at true size in one shared unit, often meters; otherwise things seem to fall too slowly or fast, and lights look wrong)
- Canonical pivot placement (ground-center, hinge-axis, snap-grid corners)
- Frozen transforms and clean coordinate-axis handedness conventions
- Photogrammetry / photo scan (a textured 3D model computed from many overlapping photos; a surface not clearly seen in at least two of them comes out missing or wrong)
- Empty magnification (enlarging past the detail that was captured shows a bigger blur, nothing new; check a scan at its final size on screen)
- Structure from motion / SfM (software matches points across photos to find where each was taken and a rough 3D shape; blur, blank walls, or low overlap break it)
- Camera intrinsics vs. extrinsics (focal length, image center, and lens distortion vs. position and direction; if both are known, skip the slow, error-prone solve)
- Surface reconstruction (turns a point cloud, the loose dots from a scan, into a joined mesh; filter out stray points first, or the shape comes out distorted)
- Non-Lambertian surface (its look changes with the viewing angle, as with gloss and glass; photo scans fail there, so dust it dull or model it by hand)
- Radiance field vs. textured mesh (a scene learned from photos, such as a NeRF, that looks real but is hard to edit or relight vs. a surface that ordinary 3D tools can edit)
- View-dependent vs. view-independent appearance (changes as the viewer moves, as shine does, vs. one stored color per point, which freezes highlights)
- Gaussian splatting / 3DGS (a radiance field of millions of soft colored blobs; draws in real time, faster than most NeRFs, but files are large and light is baked in)
- Novel view synthesis (computes pictures from spots where no camera stood; good near the captured views, broken far away, so capture along the planned camera path)
- Light field (a record of the light passing through a place in every direction; new views are taken from it instead of rendering the scene each time)
- Floaters / floating artifacts (stray blobs hanging in a captured 3D scene, often where photos are too few or differ in light; shoot more angles in steady light)

## Procedural Modeling

- Declarative Constructive Solid Geometry / CSG boolean operation trees
- Profile-driven loft, sweep, lathe, and beveled extrusion operators
- Deformer / mesh deformer (bends or twists a finished model, or runs it along a curve, by settings you can animate; it only moves points, so too few give a jagged bend)
- ML deformer / learned deformer (a network trained on costly muscle and skin results reshapes the mesh in real time; train on many poses, as unseen ones can look wrong)
- Curve modifier / path deform (a mesh bends to follow a guide curve; slide the curve through a still sheet for a page turn or peel without simulation)
- Half-edge and boundary-representation / B-rep topological mesh kernels
- Implicit-surface cube-grid projection (quad sculpting without pole pinching)
- Seeded parametric asset manifests for deterministic code-built geometry

## UV Layout

- UV unwrapping (a model is cut along seams and laid flat, so each point has a place in a picture, its UV coordinates; poor flattening stretches the image)
- Strategic UV seam placement along hard edges and occluded contours
- UV angular and area stretch minimization (distortion heatmaps)
- Rectangular UV island straightening for clean mip-aligned packing
- UV shell dilation and mip-safe gutter pixel padding
- Mirrored and overlapping UV stacking (+1 UV tile offset during baking)
- UDIM / multi-tile UV layouts (one model is spread over numbered texture tiles, so a face can get more detail than a back; check that the engine reads them)
- Primary UV0 vs. non-overlapping secondary UV1 lightmap sets (tiling material coordinates vs. zero-overlap baked lighting charts)
- UV island orientation consistency for anisotropic and directional wear
- Packing density prioritization (hero focal areas over hidden undersides)
- Texel density targets and cross-asset consistency (texture pixels per meter of surface; set by how close the camera comes, and equal on neighboring things)

## Surface Channel Layout

- Modular trim sheets (shared architectural moldings, panels, and edges)
- Snap-grid modular environment kits (shared wall, floor, and corner metrics)
- Channel-packed utility maps (ORM, RMA, MRAO: order is shader-specific; glTF 2.0 uses R=occlusion, G=roughness, B=metalness; verify mapping, sampling, and binding)
- Color textures vs. non-color data (base color is read as sRGB; normal, roughness, and mask maps hold plain numbers, so color conversion must be switched off for them)
- Color-only detail (veins or cracks drawn just in the color map look printed on; put them in the normal and roughness maps too, so they catch light)
- Compact color-palette UV strip sampling for low-memory stylized props
- Vertex painting (color values painted onto a model's corner points, often to blend dirt or wear)
- Tension map (a mask of how far a surface is stretched or squeezed as it bends; let it place folds, or cracks and dust on a stiff body such as a statue)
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
