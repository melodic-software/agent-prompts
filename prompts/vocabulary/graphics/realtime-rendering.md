# Real-Time Rendering

## Budgets, Bottlenecks, and Profiling

- Frame budget
- Frame pacing
- Percentile frame times (p99 / 1% lows)
- Hitches / stutter
- CPU-bound vs. GPU-bound
- Bandwidth-bound / fill-rate-bound / ALU-bound
- Overdraw
- GPU timestamp profiling
- Thermal throttling
- Register pressure / wave occupancy
- Pareto-frontier quality-vs.-frame-time exploration (perceptual fidelity vs. GPU cost)
- Closed-loop dynamic quality governors (hysteresis thresholds, PID scaling)

## GPU Pipeline Architecture

- Forward vs. Forward+ (tiled / clustered) rendering
- Deferred vs. visibility-buffer rendering
- Render graph / frame graph (aliasing, barrier scheduling)
- Reverse-Z depth buffer
- Early-Z / Z-prepass
- Thin-GBuffer pre-pass (compact normals, roughness, and depth before shading)
- Multiple render targets (MRT) / stencil masking
- Split-layer cockpit and view-model foreground passes (isolated depth range and motion-blur exclusion keeping foreground cabins sharp while world motion blurs)
- GPU synchronization (barriers, fences, semaphores)
- Swapchain / VSync / VRR / mailbox presentation
- Shader stages (vertex, tessellation, mesh, fragment, compute, ray)
- GPU work graphs (device-side producer-consumer node dispatch)
- Subgroup / wave intrinsics
- Bindless rendering / bindless resources
- PSO precaching / shader precompilation / pipeline cache
- Shader permutations
- Async compute / time slicing / amortization
- Job system / multithreading / allocation-free frames

## Submission, Culling, and Geometry

- Draw calls / state changes
- Instancing / batching
- GPU-driven rendering / indirect draws
- Culling (frustum, occlusion, distance, backface, subpixel)
- Hierarchical Z-buffer (HZB)
- LOD (level of detail: simpler shapes for things farther from the camera) / HLOD / impostors
- Asset streaming
- Virtualized geometry / meshlets / mesh shaders
- Post-transform vertex cache / mesh quantization
- GPU block texture compression (BCn / ASTC / ETC2)
- GPU particle systems
- Ray marching / signed distance fields (SDF) / sphere tracing
- Alpha to coverage / alpha testing vs. alpha blending
- Order-independent transparency (OIT)
- Dynamic resolution scaling (fewer pixels are drawn while the graphics card is overloaded, so that the frame rate holds)
- Variable rate shading (VRS)

## Virtual Camera, Post-Processing, and Temporal Stability

- Physical camera (aperture, shutter speed, ISO)
- Field of view (FOV)
- Exposure / eye adaptation
- Tone mapping (ACES / AgX / PBR Neutral)
- Color grading / LUT / white balance
- Depth of field / bokeh / motion blur
- Bloom / glare / lens flare / halation
- Karis-average progressive downsample-upsample bloom pyramid (firefly suppression)
- Chromatic aberration / vignetting / lens distortion
- Film grain / sensor noise
- Temporal anti-aliasing (TAA) / temporal upscaling (TAAU)
- MSAA / FXAA / SMAA
- Ghosting / disocclusion / motion vectors
- Neighborhood clamping / variance clipping
- Hard camera-cut temporal-history flush (discontinuity reset across cuts)
- Spatial-temporal denoising (SVGF / a-trous)
- Denoiser albedo demodulation/remodulation with normal/depth edge-stopping weights
- AOV mask-preserving denoising (exempting fine strands or facets from blur)
- Specular aliasing / mip mapping / anisotropic filtering
- Temporal stability / flicker / blue noise dithering

## Look Development and Graphics QA

- Look development / reference matching / A/B captures / blind review
- Neutral turntable (the model turns in calibrated, neutral light beside a color chart, a gray ball, and a chrome ball, so a lighting fault is not blamed on the model; verifies isolated look, not in-context gameplay readability or runtime frame budget)
- Two versions in one light vs. one version in several lights (shows whether the model got better vs. whether it holds up when the light changes)
- Clay render (the model in one plain material without albedo or roughness textures so geometry and silhouette are judged alone; hides surface map faults unless normal maps are intentionally retained)
- Light rig rotation (all lamps turn around the model together, to see how it holds up from every side)
- Visual regression testing / bisecting regressions
- GPU frame capture (all graphics commands of one picture are recorded, so that each step can be inspected later)
