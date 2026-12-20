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

## GPU Pipeline Architecture

- Forward vs. Forward+ (tiled / clustered) rendering
- Deferred vs. visibility-buffer rendering
- Render graph / frame graph (aliasing, barrier scheduling)
- Reverse-Z depth buffer
- Early-Z / Z-prepass
- Multiple render targets (MRT) / stencil masking
- GPU synchronization (barriers, fences, semaphores)
- Swapchain / VSync / VRR / mailbox presentation
- Shader stages (vertex, tessellation, mesh, fragment, compute, ray)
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
- LOD (level of detail) / HLOD / impostors
- Asset streaming
- Virtualized geometry / meshlets / mesh shaders
- Post-transform vertex cache / mesh quantization
- GPU block texture compression (BCn / ASTC / ETC2)
- GPU particle systems
- Ray marching / signed distance fields (SDF) / sphere tracing
- Alpha to coverage / alpha testing vs. alpha blending
- Order-independent transparency (OIT)
- Dynamic resolution scaling / variable rate shading (VRS)

## Virtual Camera, Post-Processing, and Temporal Stability

- Physical camera (aperture, shutter speed, ISO)
- Field of view (FOV)
- Exposure / eye adaptation
- Tone mapping (ACES / AgX / PBR Neutral)
- Color grading / LUT / white balance
- Depth of field / bokeh / motion blur
- Bloom / glare / lens flare / halation
- Chromatic aberration / vignetting / lens distortion
- Film grain / sensor noise
- Temporal anti-aliasing (TAA) / temporal upscaling (TAAU)
- MSAA / FXAA / SMAA
- Ghosting / disocclusion / motion vectors
- Neighborhood clamping / variance clipping
- Spatial-temporal denoising (SVGF / a-trous)
- Specular aliasing / mip mapping / anisotropic filtering
- Temporal stability / flicker / blue noise dithering

## 2D, Stylized, XR Rendering, and Graphics QA

- Non-photorealistic rendering (cel / toon shading, quantized ramps)
- Stylized outlines (extrusion, Sobel, Fresnel rim) / halftone / hatching
- 2D sprite batching / texture atlases / nine-slice scaling
- Pixel-perfect snapping
- Stereoscopic / multi-view rendering
- Foveated rendering
- VR comfort / locomotion / stable horizon
- Lens distortion and chromatic pre-warp
- Asynchronous reprojection / timewarp / motion-to-photon latency
- Look development / reference matching / A/B captures / blind review
- Visual regression testing / bisecting regressions / GPU frame capture
