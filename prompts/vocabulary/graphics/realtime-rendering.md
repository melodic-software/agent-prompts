# Real-Time Rendering

## Frame Budgets

- Real-time vs. offline rendering / pre-rendering (milliseconds per picture, so quality gives way to speed, vs. minutes or hours; choose offline when nothing must react to a user)
- Frame budget / frame-time budget (the milliseconds one picture may take, 33.3 at 30 frames per second, 16.7 at 60; every effect spends from it, and going over causes a hitch)
- Frame pacing
- Percentile frame times (p99 / 1% lows)
- Hitches / stutter
- Shader-compilation stutter vs. traversal stutter (a pause at the first use of a shader, so compile it ahead, vs. on moving into an area whose data must load)
- Pareto-frontier quality-vs.-frame-time exploration (perceptual fidelity vs. GPU cost)
- Closed-loop dynamic quality governors (hysteresis thresholds, PID scaling)

## Performance Profiling

- CPU-bound vs. GPU-bound
- Bandwidth-bound / fill-rate-bound / ALU-bound
- Pixel overdraw vs. 2x2 quad overdraw (layered fragment shading waste vs. inactive helper-lane overshading on microtriangles)
- GPU timestamp profiling
- Thermal throttling
- Register pressure / wave occupancy

## GPU Pipeline Architecture

- Forward vs. Forward+ rendering (classic multi-pass vs. tiled and clustered light culling)
- Deferred vs. visibility-buffer rendering
- Render graph / frame graph (aliasing, barrier scheduling)
- Reverse-Z depth buffer
- Early-Z / Z-prepass
- Thin-GBuffer pre-pass (compact normals, roughness, and depth before shading)
- Multiple render targets / MRT and stencil masking
- Split-layer cockpit and view-model foreground passes (isolated depth range and motion-blur exclusion keeping foreground cabins sharp while world motion blurs)
- GPU synchronization (barriers, fences, semaphores)
- Swapchain / VSync / VRR / mailbox presentation
- Shader and shader stages (a program on the graphics card, such as for how a surface answers light; stages: vertex, tessellation, mesh, fragment, compute, ray)
- GPU work graphs (device-side producer-consumer node dispatch)
- Subgroup / wave intrinsics
- Bindless rendering / bindless resources
- PSO precaching / shader precompilation / pipeline cache
- Uber-shaders and shader permutation explosions (compile-time variant pruning vs. runtime dynamic branching)
- Async compute / time slicing / amortization
- Job system / multithreading / allocation-free frames

## Geometry Submission

- Draw calls / state changes
- Instancing vs. batching (one model drawn many times in one call, each copy with its own place and size, vs. different models that share a material merged into one)
- GPU-driven rendering / indirect draws
- Culling (frustum, occlusion, distance, backface, subpixel)
- Hierarchical Z-buffer / HZB
- LOD / HLOD / impostors (level of detail: simpler shapes and proxies for distant geometry)
- Card / billboard (a flat picture, often turned to face the camera, stands in for a small or far-off solid thing; circling or rising above it exposes the trick)
- Unlit vs. lit card (footage on a flat panel keeps its filmed light, which must match the scene, vs. also takes the scene's, so film it in even light)
- Asset streaming
- Terrain geometry clipmaps (camera-centered nested regular heightfield grids streaming seamless terrain LOD)
- Virtualized geometry / meshlets / mesh shaders (models split into clusters, drawn only as fine as the view needs, without handmade LODs; mesh shaders are programs that draw clusters)
- Meshlet cluster and normal-cone backface culling (per-cluster bounding-sphere frustum, HZB occlusion, and normal-cone rejection before rasterization)
- Post-transform vertex cache / mesh quantization
- GPU block texture compression format roles (BC1/BC3 legacy color, BC4 scalar masks, BC5 two-channel normals, BC6H HDR, BC7 hero LDR, ASTC, and ETC2)
- GPU particle systems
- Ray marching / SDF signed distance fields / sphere tracing
- Implicit vs. explicit representation (a function asked point by point, such as a distance field, vs. a list of parts, such as triangles or splats, often faster to draw and edit)
- Alpha blending vs. alpha testing, alpha-to-coverage, and temporally resolved dithered alpha (sorted translucency vs. binary cutout vs. MSAA/TAA stochastic coverage)
- Order-independent transparency / OIT
- Transparent depth prepass (a ghost or fading figure writes its depth before its color, so its own inner and far parts do not show through the front)
- Dynamic resolution scaling (fewer pixels are drawn while the graphics card is overloaded, so that the frame rate holds)
- Variable rate shading / VRS
