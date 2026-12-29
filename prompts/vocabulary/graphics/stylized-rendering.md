# Stylized Rendering

## Illustrative Shading

- Cel / toon quantized irradiance bands (light falls in a few hard steps; several lamps can overbrighten or muddle them, so shade a figure from one key light)
- 1D stepped diffuse ramp textures (artist-authored shadow terminators)
- Half-Lambert and wrapped diffuse shading / wrap lighting (light reaches a little past the usual shadow edge, softening harsh shadow dropoff)
- Gooch warm-to-cool technical and illustrative shading
- Artistic shadow-line custom normal editing (sculpted face-shadow control)
- Shadow-threshold SDF face masks (clean directional cast shapes)
- Stylized Fresnel rim highlights / facing ratio (surfaces seen edge-on get brighter or more solid; cut hard or kept to the lit side; for ghosts, shields, or bubbles)
- Stepped and anisotropic Kajiya-Kay hair specular bands
- MatCap sphere-mapped view-space shading (material capture)
- Unlit hand-painted diffuse with baked directional ambient gradients
- Colored shadow tinting (hue-shifted shadows independent of direct light)

## Silhouette Outlines

- Inverted-hull backface-extrusion outlines
- Smoothed-average normal baking for crack-free hull extrusion
- Vertex-color outline thickness, taper, and depth Z-bias control
- Depth-normal discontinuity screen-space outlines (Roberts Cross / Laplacian)
- Material-ID and UV-seam crease mask outline injection
- Distance-compensated screen-space stroke width scaling
- Jump-Flood Algorithm / JFA screen-space silhouette outlines
- Wireframe vs. wireframe with hidden-line removal (every edge shows vs. solid parts cover the lines behind them)

## Painterly Surface Passes

- Tonal Art Maps / TAMs for mip-stable real-time cross-hatching
- Object-space and triplanar procedural pen-and-ink hatching
- Halftone / Ben-Day dot screening driven by luminance bands
- Screen-tone comic shadow overlays locked to view or surface space
- Painterly Kuwahara and anisotropic oil-brushstroke post filters
- Brush-stroke normal and UV perturbation for painterly surface breakup
- World-space and geometry-anchored painterly brushstroke shaders (preventing screen-space shower-door swimming during camera motion)
- Structural form abstraction simplifying high-frequency micro-detail into cohesive painterly tonal planes
- Watercolor pigment pooling, wet-edge granulation, and paper-grain overlays

## Stylized Aesthetic Modes

- Low-poly flat-shaded faceted geometry and vertex-color palettes
- Retro affine texture mapping (perspective-uncorrected UV warping)
- Fixed-point vertex coordinate jitter and screen-grid vertex snapping
- Color posterization and screen-space ordered dithering
- Low-resolution render-target downscaling with crisp upsampling
- Voxel chunk greedy meshing (merged coplanar face reduction)
- Per-vertex voxel ambient occlusion (corner-neighbor darkening)
- Point-cloud rendering (separate dots mark the surfaces, with no polygons joining them)
- Smooth voxel isosurface extraction (Marching Cubes / Dual Contouring)
- Stepped 3D animation / 3D on twos (each pose lasts two or three of 24 frames a second, as a finished look, as in drawn work; figures can stutter if the camera moves smoothly)
- Drawn face on a 3D head (eyes and mouth are pictures swapped on the surface, with see-through parts, so they can take any shape without bending the mesh)
- Tilt-shift miniature diorama depth-of-field framing
- Papercraft, cardboard-cutout, and folded-crease shading aesthetics
- Monochrome, high-contrast noir, and selective spot-color grading
- Claymation fingerprint-normal micro-variation and soft subsurface feel

## Stylized World Readability

- Normal-transferred foliage canopies (spherical / dome proxy normals)
- Foliage cards / alpha-card painterly leaf clusters with view-facing billboarding (leaf pictures on see-through planes; cheap, but flat up close and costly where they overlap)
- Stylized toon water (depth-intersection foam rings and stepped caustics)
- Planar stylized grass blades aligned with underlying terrain color
- Gradient-mapped atmospheric distance fog (depth-color key framing)
- Stylized specular brush strokes and hand-painted wear masks
- Rim-separated character-from-background contrast biasing
- Per-character focal-length flattening (telephoto vertex projection for hero silhouettes)
- Stylized shadow-catcher blobs and tinted contact anchors
- World-space cloud-shadow scrolling overlays
