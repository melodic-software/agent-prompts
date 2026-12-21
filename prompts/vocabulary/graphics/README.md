# Graphics and Imaging

Visual pipelines, art direction craft, and imaging fundamentals ordered macro to micro. Pick your dimension and visual lane—2D, 3D Stylized NPR, 3D Photoreal PBR, VFX, or XR—and load only the slices needed without pulling in unrelated graphics pipelines.

## Vocabulary Index

### Cameras and VFX

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Cameras | [game-cameras.md](game-cameras.md) | 2D, 3D | `game-feel`, `level-design`, `game-math`, `platformer-mechanics` | Projections, 2.5D dioramas, camera rigs, spring-arm occlusion, deadzones, bounds, aspect scaling, and framing |
| Game VFX | [game-vfx.md](game-vfx.md) | 2D, 3D | `game-feel`, `melee-combat`, `realtime-rendering`, `motion` | Real-time particles, trails, flipbooks, VFX shaders, distortion, destruction, timing beats, and overdraw budgets |

### 2D Graphics

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| 2D Rendering | [2d-rendering.md](2d-rendering.md) | 2D | `game-cameras`, `pixel-art`, `tilemaps`, `image-processing` | Sprite batching, atlases, Y/isometric Z-sorting, 2D normal/SDF lighting, radiance cascades, vector skins, and 2D shaders |
| Pixel Art | [pixel-art.md](pixel-art.md) | 2D, Style | `2d-rendering`, `2d-animation`, `color-design`, `tilemaps` | Pixel clusters, hue shifting, selout, dithering restraint, indexed palettes, sub-pixel motion, integer scaling, and CRT/LCD |
| Tilemaps | [tilemaps.md](tilemaps.md) | 2D | `2d-rendering`, `level-design`, `platformer-mechanics`, `tactics-mechanics` | Square/isometric/hex tile grids, 47-tile/dual-grid/Wang autotiling, chunk streaming, merged tile collision, and slopes |
| 2D Animation | [2d-animation.md](2d-animation.md) | 2D | `2d-rendering`, `pixel-art`, `game-feel`, `motion` | Frame-by-frame cel craft, cutout/mesh puppet rigs, directional sheets, hitbox metadata, flipbooks, and 2D secondary chains |

### 3D and Stylized Graphics

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Character Animation | [character-animation.md](character-animation.md) | 3D | `3d-asset-pipeline`, `melee-combat`, `game-feel`, `motion` | 3D skeletal rigging, FACS/visemes, mocap cleanup, blend trees, motion matching, IK, foot-skate suppression, and ragdolls |
| 3D Asset Pipeline | [3d-asset-pipeline.md](3d-asset-pipeline.md) | 3D | `pbr-materials`, `character-animation`, `realtime-rendering`, `game-architecture` | Mesh topology, UV packing, trim sheets, cage baking, LOD chains, impostors, collision hulls, validation, and glTF/OpenUSD |
| Stylized Rendering | [stylized-rendering.md](stylized-rendering.md) | 3D, Style | `pbr-materials`, `light-transport`, `color-design`, `horror-mechanics` | Cel/toon bands, custom normals, hull/edge outlines, hatching, halftone, painterly/retro/voxel aesthetics, and stylized foliage |
| Real-Time Rendering | [realtime-rendering.md](realtime-rendering.md) | 3D | `light-transport`, `pbr-materials`, `game-architecture`, `runtime-performance` | Frame budgets, forward/deferred/visibility pipelines, frame graphs, culling, meshlets, post-processing, TAA, and graphics QA |
| Light Transport | [light-transport.md](light-transport.md) | 3D | `realtime-rendering`, `pbr-materials`, `color-science`, `horror-mechanics` | Path tracing, hardware ray tracing, radiometry, global illumination, shadow maps, AO, reflections, and volumetric media |
| PBR Materials | [pbr-materials.md](pbr-materials.md) | 3D, Style | `light-transport`, `3d-asset-pipeline`, `stylized-rendering`, `color-science` | Microfacet BRDFs, energy conservation, metallic/roughness workflows, subsurface, layering, weathering, water, and foliage |

### XR and Media Imaging

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| XR Rendering | [xr-rendering.md](xr-rendering.md) | XR, 3D | `realtime-rendering`, `spatial-audio`, `game-cameras`, `motion` | Multi-view stereo, foveation, chromatic pre-warp, ATW/ASW reprojection, comfort locomotion, passthrough, and spatial MR |
| Color Science | [color-science.md](color-science.md) | 2D, 3D | `light-transport`, `color-design`, `image-processing`, `video-streaming` | CIE colorimetry, perceptual spaces, wide gamuts, HDR transfer functions, ICC profiles, LUTs, and view transforms |
| Image Processing | [image-processing.md](image-processing.md) | 2D, 3D | `color-science`, `2d-rendering`, `video-streaming`, `visual-qa` | Resampling kernels, alpha compositing, dithering, codecs, vector/glyph rasterization, demosaicing, and quality metrics |
| Video Streaming | [video-streaming.md](video-streaming.md) | Media | `image-processing`, `color-science`, `networking`, `runtime-performance` | Video codecs, rate control, ABR ladders, CMAF packaging, low-latency chunked delivery, A/V sync, and RTP transport |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| 2D Hand-Drawn and Vector Visuals | `game-cameras`, `2d-rendering`, `2d-animation`, `game-vfx`, `image-processing` | Illustrated, cel-animated, or vector 2D games and interactive canvases |
| 2.5D Sprite-in-3D Diorama | `game-cameras`, `2d-rendering`, `pixel-art`, `2d-animation`, `stylized-rendering`, `game-vfx` | Hybrid 2D pixel sprites lit and staged inside stylized 3D diorama worlds |
| 3D Photoreal PBR and Spatial XR | `game-cameras`, `realtime-rendering`, `light-transport`, `pbr-materials`, `3d-asset-pipeline`, `character-animation`, `xr-rendering`, `spatial-audio`, `color-science` | High-fidelity 3D physically based rendering and stereoscopic VR/MR experiences |
