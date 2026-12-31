# Computer Graphics

Real-time staging, hardware-era looks, 2D sprite/vector pipelines, 3D PBR/stylized rendering, asset interchange, post-processing, atmospheric rendering, digital humans, hair grooming, GPU compute/voxel programming, graphics scalability, XR stereoscopy, color science, and raster image processing.

## Vocabulary Index

### Real-Time Staging

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Game Cameras | [game-cameras.md](game-cameras.md) | Realtime, 2D, 3D | `game-feel`, `level-design`, `cinematography`, `cutscene-design`, `game-math`, `screen-formats` | Projections, named game views, screen scrolling, 2.5D dioramas, camera rigs, spring-arm occlusion, deadzones, bounds, aspect scaling, and gameplay framing |
| Game VFX | [game-vfx.md](game-vfx.md) | Realtime, 2D, 3D | `game-feel`, `melee-combat`, `realtime-rendering`, `motion` | Real-time particles, trails, flipbooks, VFX shaders, distortion, destruction, timing beats, and overdraw budgets |

### Period Looks

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Hardware-Era Looks | [hardware-era-looks.md](hardware-era-looks.md) | Realtime, 2D, 3D | `game-art-styles`, `pixel-art`, `2d-rendering`, `tilemaps`, `stylized-rendering` | What old machines forced on the picture: early arcade displays, 8-bit and 16-bit limits, handhelds, early 3D, pre-rendered and digitized art, and visible workarounds |

### 2D Pipeline

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| 2D Rendering | [2d-rendering.md](2d-rendering.md) | Realtime, 2D | `game-cameras`, `pixel-art`, `tilemaps`, `image-processing` | Sprite batching, atlases, GPU 2D vector paths, Y/isometric Z-sorting, 2D SDF lighting, and 2D shaders |
| Pixel Art | [pixel-art.md](pixel-art.md) | 2D | `2d-rendering`, `2d-animation`, `hardware-era-looks`, `color-design`, `tilemaps` | Pixel clusters, hue shifting, selout, dithering restraint, indexed palettes, sub-pixel motion, and integer scaling |
| Tilemaps | [tilemaps.md](tilemaps.md) | Realtime, 2D | `2d-rendering`, `level-design`, `platformer-mechanics`, `tactics-mechanics` | Square/isometric/hex tile grids, 47-tile/dual-grid/Wang autotiling, chunk streaming, merged tile collision, and slopes |
| 2D Animation | [2d-animation.md](2d-animation.md) | Realtime, 2D | `2d-rendering`, `pixel-art`, `concept-art`, `game-feel`, `motion`, `animation-production` | Frame-by-frame cel craft, rotoscoped and digitized sources, cutout/mesh puppet rigs, directional sheets, hitbox metadata, flipbooks, and secondary chains |

### 3D Assets

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| 3D Asset Pipeline | [3d-asset-pipeline.md](3d-asset-pipeline.md) | 3D | `3d-asset-interchange`, `pbr-materials`, `character-animation`, `concept-art`, `realtime-rendering`, `working-from-reference`, `creative-production` | Functional blockout, mesh topology, procedural modeling, UV packing, trim sheets, channel maps, and high-to-low cage baking |
| 3D Asset Interchange | [3d-asset-interchange.md](3d-asset-interchange.md) | 3D | `3d-asset-pipeline`, `content-pipelines`, `realtime-rendering`, `character-animation`, `game-physics` | Geometry roles, LOD chains, QEM decimation, octahedral impostors, rig skinning budgets, collision proxies, asset publishing, KTX2, glTF 2.0, OpenUSD, and Alembic |
| Working from Reference | [working-from-reference.md](working-from-reference.md) | 3D, Media | `concept-art`, `3d-asset-pipeline`, `character-animation`, `2d-animation`, `digital-humans`, `rights-clearance` | Matching a figure to pictures, carving and modeling, relief and joins, stop-motion craft, live-action reference, arcs, blocking passes, and measuring motion against a video |

### 3D Characters

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Character Animation | [character-animation.md](character-animation.md) | Realtime, 3D | `3d-asset-pipeline`, `digital-humans`, `melee-combat`, `game-feel`, `motion`, `animation-production`, `choreography` | 3D skeletal rigging, FACS/visemes, mocap cleanup, blend trees, motion matching, IK, foot-skate suppression, and ragdolls |
| Digital Humans | [digital-humans.md](digital-humans.md) | Realtime, 3D, Media | `hair-grooming`, `character-animation`, `pbr-materials`, `light-transport`, `realtime-rendering`, `post-processing`, `3d-asset-pipeline`, `cinematography`, `color-science`, `screen-acting`, `costume-design`, `rights-clearance` | Believable people: telling a change in the person from a change in light or camera, uncanny valley, likeness, face capture, face shape, skin and skin tone, eyes, teeth, and small face movements |
| Hair Grooming | [hair-grooming.md](hair-grooming.md) | Realtime, 3D, Media | `digital-humans`, `character-animation`, `pbr-materials`, `light-transport`, `3d-asset-pipeline` | Hair grooms, guide hairs, hair cards vs. strands, strand LOD and card transitions, tightly coiled hair, vellus hair, melanin pigments, R/TT/TRT lobes, dual/multiple scattering, and deep opacity/shadow maps |

### Rendering

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Light Transport | [light-transport.md](light-transport.md) | Realtime, 3D | `atmospheric-rendering`, `realtime-rendering`, `gpu-programming`, `pbr-materials`, `color-science`, `horror-mechanics`, `cinematography`, `painting` | Path tracing, Monte Carlo sampling, radiometry, nested dielectrics, global illumination, light captured from real places, shadow maps, AO, and reflections |
| PBR Materials | [pbr-materials.md](pbr-materials.md) | Realtime, 3D | `light-transport`, `3d-asset-pipeline`, `stylized-rendering`, `color-science`, `digital-humans` | Microfacet BRDFs, energy conservation, metallic/roughness workflows, OpenPBR/MaterialX, subsurface, weathering, and water |
| Atmospheric Rendering | [atmospheric-rendering.md](atmospheric-rendering.md) | Realtime, 3D | `light-transport`, `realtime-rendering`, `game-vfx`, `color-science` | Solar ephemeris, skyboxes, Rayleigh/Mie atmospheric scattering, aerial perspective, volumetric froxel fog, light shafts, clouds, and participating media |
| Stylized Rendering | [stylized-rendering.md](stylized-rendering.md) | Realtime, 3D | `game-art-styles`, `style-traits`, `art-direction`, `pbr-materials`, `light-transport`, `design-styles` | Cel/toon bands, custom normals, hull/edge outlines, hatching, halftone, painterly/retro/voxel aesthetics, and stylized foliage |
| Post-Processing | [post-processing.md](post-processing.md) | Realtime, 3D | `realtime-rendering`, `game-cameras`, `cinematography`, `color-science`, `color-grading`, `visual-qa` | Physical camera optics, exposure, tone mapping, DoF bokeh, motion blur, bloom, TAA/denoising, reactive masks, and lookdev graphics QA |
| XR Rendering | [xr-rendering.md](xr-rendering.md) | Realtime, 3D, XR | `realtime-rendering`, `spatial-audio`, `game-cameras`, `motion` | Multi-view stereo, foveation, chromatic pre-warp, ATW/ASW reprojection, comfort locomotion, passthrough, and spatial MR |

### Graphics Programming

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Real-Time Rendering | [realtime-rendering.md](realtime-rendering.md) | Realtime, 3D | `post-processing`, `gpu-programming`, `graphics-scalability`, `light-transport`, `pbr-materials`, `digital-humans`, `game-architecture`, `runtime-performance`, `art-direction`, `virtual-production` | Frame budgets, forward/deferred/visibility pipelines, frame graphs, culling, meshlets, shader pipelines, and GPU submission |
| GPU Programming | [gpu-programming.md](gpu-programming.md) | Realtime, 2D, 3D | `realtime-rendering`, `light-transport`, `game-math`, `game-tooling` | Bind groups, UBO/SSBO alignment, staging rings, browser GPU recovery, compute scans/compaction, hardware ray-tracing pipelines, BVH/SBT, shader IR/fp16 hygiene, and sparse voxel SVO/brickmaps |
| Graphics Scalability | [graphics-scalability.md](graphics-scalability.md) | Realtime, 2D, 3D | `realtime-rendering`, `color-science`, `game-tooling`, `runtime-performance`, `game-shell` | Hardware auto-detection, VRAM budget meters, quality tier ladders, display/HDR calibration, neural super-resolution, frame generation, PSO pre-warming, and built-in benchmarks |

### Imaging

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Color Science | [color-science.md](color-science.md) | 2D, 3D, Media | `light-transport`, `color-design`, `color-grading`, `image-processing` | CIE colorimetry, perceptual spaces, wide gamuts, HDR transfer functions, OpenColorIO, LUTs, and view transforms |
| Image Processing | [image-processing.md](image-processing.md) | 2D, Media | `color-science`, `compositing`, `2d-rendering`, `visual-qa`, `photography` | Resampling kernels, alpha compositing, dithering, codecs, vector/glyph rasterization, optical flow, and quality metrics |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| 2D Illustrated Vector Visuals | `game-cameras`, `2d-rendering`, `2d-animation`, `game-vfx`, `image-processing` | Illustrated, cel-animated, or vector 2D games and interactive canvases |
| 2.5D Sprite-in-3D Diorama | `game-cameras`, `2d-rendering`, `pixel-art`, `2d-animation`, `stylized-rendering`, `game-vfx` | Hybrid 2D pixel sprites lit and staged inside stylized 3D diorama worlds |
| Period-Faithful Retro Look | `hardware-era-looks`, `game-cameras`, `pixel-art`, `2d-rendering`, `tilemaps`, `2d-animation`, `stylized-rendering` | Rebuilding the look of one named hardware era, strictly or loosely, from its visible limits |
| 3D Photoreal PBR Pipeline | `game-cameras`, `realtime-rendering`, `post-processing`, `light-transport`, `atmospheric-rendering`, `pbr-materials`, `3d-asset-pipeline`, `3d-asset-interchange`, `character-animation`, `color-science` | Physically based 3D lookdev, lighting, atmosphere, post-processing, materials, asset interchange, and real-time frame-budget engineering |
| Figure from Reference | `working-from-reference`, `concept-art`, `3d-asset-pipeline`, `pbr-materials`, `character-animation` | Modeling a figure from finished pictures, animating it from a video, and checking both against the reference (pair with digital-humans or rights-clearance when matching a real person or licensed photo) |
| Believable Digital Human | `digital-humans`, `hair-grooming`, `character-animation`, `pbr-materials`, `light-transport`, `realtime-rendering`, `post-processing`, `3d-asset-pipeline`, `cinematography` | Making a person who looks real, or finding out whether a digital face looks wrong because of the person (shape, skin, eyes, hair, movement) or the picture (light, camera, processing) |
| Custom GPU Pipeline | `gpu-programming`, `realtime-rendering`, `post-processing`, `light-transport`, `atmospheric-rendering`, `pbr-materials`, `game-math`, `game-tooling` | Zero-engine or custom browser/native GPU shader pipelines, compute passes, sparse voxels, physically based lighting, atmosphere, post-processing, and headless GPU verification |
| AAA Graphics Settings | `graphics-scalability`, `realtime-rendering`, `color-science`, `game-tooling`, `runtime-performance`, `game-shell` | Designing PC/console graphics menus, VRAM meters, hardware auto-detection, neural upscaling/frame generation, HDR calibration, and built-in benchmarks |
