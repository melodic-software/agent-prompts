# Real-Time Rendering

## Frame Budgets

- Frame budget
- Frame pacing
- Percentile frame times (p99 / 1% lows)
- Hitches / stutter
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
- Shader stages (vertex, tessellation, mesh, fragment, compute, ray)
- GPU work graphs (device-side producer-consumer node dispatch)
- Subgroup / wave intrinsics
- Bindless rendering / bindless resources
- PSO precaching / shader precompilation / pipeline cache
- Uber-shaders and shader permutation explosions (compile-time variant pruning vs. runtime dynamic branching)
- Async compute / time slicing / amortization
- Job system / multithreading / allocation-free frames

## Geometry Submission

- Draw calls / state changes
- Instancing / batching
- GPU-driven rendering / indirect draws
- Culling (frustum, occlusion, distance, backface, subpixel)
- Hierarchical Z-buffer (HZB)
- LOD / HLOD / impostors (level of detail: simpler shapes and proxies for distant geometry)
- Asset streaming
- Terrain geometry clipmaps (camera-centered nested regular heightfield grids streaming seamless terrain LOD)
- Virtualized geometry / meshlets / mesh shaders
- Meshlet cluster and normal-cone backface culling (per-cluster bounding-sphere frustum, HZB occlusion, and normal-cone rejection before rasterization)
- Post-transform vertex cache / mesh quantization
- GPU block texture compression format roles (BC1/BC3 legacy color, BC4 scalar masks, BC5 two-channel normals, BC6H HDR, BC7 hero LDR, ASTC, and ETC2)
- GPU particle systems
- Ray marching / SDF signed distance fields / sphere tracing
- Alpha blending vs. alpha testing, alpha-to-coverage, and temporally resolved dithered alpha (sorted translucency vs. binary cutout vs. MSAA/TAA stochastic coverage)
- Order-independent transparency (OIT)
- Dynamic resolution scaling (fewer pixels are drawn while the graphics card is overloaded, so that the frame rate holds)
- Variable rate shading (VRS)
