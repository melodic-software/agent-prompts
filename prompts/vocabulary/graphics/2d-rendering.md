# 2D Rendering

## Sprite Batching Pipeline

- Uniform sprite sheets vs. tightly packed texture atlases
- Deterministic rectangle bin-packing algorithms (MaxRects, Skyline, guillotine)
- Dynamic and static sprite batching (single-draw quad submission)
- Texture-array and bindless multi-atlas sprite rendering
- Atlas edge-extrusion padding and texel-bleed prevention
- Half-texel UV inset clamping for crisp sub-rect sampling
- Tight-fit polygon sprite meshes (transparent-texel overdraw reduction)
- 9-slice / nine-patch and 3-slice stretchable sprite frames
- Repeating-tile vs. stretched sprite interior fill modes
- Instanced quad streams and per-sprite GPU buffer packing
- Virtual reference resolution and aspect-fit viewport scaling
- Sub-texel mipmap bleeding suppression in 2D atlases
- Premultiplied-alpha sprite compositing and edge-fringe hygiene
- Transparency checkerboard (editors show empty pixels as gray and white squares; image generators may paint those squares in, so check for a real alpha channel)
- Additive, multiply, and screen 2D blend-mode batching breaks

## Depth Layer Composition

- Explicit render-layer and sub-layer Z-index stacks
- Y-sorting (vertical foot-pivot painter's order)
- Isometric topological Z-sorting (depth-graph painter's DAG)
- Tall-object sprite splitting across isometric depth cells
- Packed 64-bit sort keys (layer, material, blend, depth)
- Front-to-back opaque cutout vs. back-to-front translucent passes
- Depth-buffer write masking for 2.5D hybrid 2D/3D occlusion
- Foreground-background parallax render buckets
- Horizon-anchored vs. world-anchored parallax zoom compensation
- Seamless horizontal and vertical parallax wrap-around tiling
- Multiplane backdrop (a painted place split into layers at different distances, so that a moving view gives it depth)
- Stencil-masked portal cutouts and reveal silhouettes
- Planar clip rectangles and scissor-box layer masking

## 2D Illumination

- 2D normal-mapped sprites (tangent-space directional and point shading)
- 2D specular, roughness, and rim-light sprite masks
- Fake rim light from an inner glow (a glow just inside a flat figure's outline, masked away except on the side facing the lamp, passes for an edge light)
- Multiplicative ambient and colored lightmap compositing
- 2D raycast visibility polygons (shadow-casting occluder segments)
- Hard and soft penumbra 2D shadow-volume projection
- Jump Flooding Algorithm / JFA 2D distance-field generation
- 2D SDF ray-marched global illumination / GI
- 2D Radiance Cascades (multi-scale angular-spatial light probes)
- Emissive sprite extraction and selective 2D bloom masks
- Light-cookie projection and animated caustic overlays
- Planar 2D water reflections with sine and noise ripple distortion
- Drop shadow vs. projected shadow / sheared skew-sprite shadow (an even, offset copy makes a thing seem to float vs. a slanted one on the ground makes it stand; sharp at the contact, softer farther off)
- Day-night ambient ramp tinting and palette-graded lighting

## GPU 2D Vector Path Rendering

- Spline-tessellated 2D vector fill and stroke geometry
- Loop-Blinn implicit curve shading on GPU triangles
- Stencil-then-Cover non-convex vector path fills
- Compute-tiled 2D vector rasterization (coarse/fine tile binning)
- Analytic pixel-area coverage masks for anti-aliased path edges
- Clipped layer and backdrop-filter compositing stacks
- Dirty-rectangle and damage-region partial redraw
- Retained scene-graph vs. immediate-mode 2D draw lists
- Subpixel-positioned glyph and vector-path atlas caching
- Linear-light color-managed 2D compositing

## 2D Shader Effects

- 2D terrain-ribbon skins with angle-based edge-cap sprites
- 2D SDF shape primitives and smooth boolean blends
- Signed-distance crisp 2D icons and decals (SDF / MSDF)
- Indexed palette-swap LUT shaders (runtime team and biome recoloring)
- Neighbor-sample outer and inner sprite outline shaders
- Solid-color hit-flash and invulnerability blink tint shaders
- Dissolve, wipe, and noise-threshold sprite reveal shaders
- UV-scroll and sine-wave foliage or water sway displacement
- Chromatic-split and glitch-slice 2D sprite distortion
- Screen-space 2D fog overlays and vignette framing
- Off-screen render-target caching for static composite sprites
