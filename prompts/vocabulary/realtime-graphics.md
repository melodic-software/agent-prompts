# Real-Time Graphics Vocabulary

Read when building, profiling, or auditing real-time 2D/3D rendering pipelines, GPU shaders, lighting, shadows, PBR materials, post-processing, procedural geometry, stylized rendering, or XR rendering.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [GPU Pipeline, Architecture, and Rendering Performance](#gpu-pipeline-architecture-and-rendering-performance)
- [Lighting, Global Illumination, Shadows, and Reflections](#lighting-global-illumination-shadows-and-reflections)
- [Materials, Surfaces, Atmosphere, and Water](#materials-surfaces-atmosphere-and-water)
- [Virtual Camera, Post-Processing, and Temporal Stability](#virtual-camera-post-processing-and-temporal-stability)
- [Geometry, Procedural Worlds, Stylized and XR Rendering, and Graphics QA](#geometry-procedural-worlds-stylized-and-xr-rendering-and-graphics-qa)

## GPU Pipeline, Architecture, and Rendering Performance

- **Budgets and bottlenecks:** Frame budget, frame pacing, percentile frame times (p99 / 1% lows), hitches / stutter, CPU-bound vs. GPU-bound, bandwidth-bound / fill-rate-bound, overdraw, profiling / GPU timers, thermal throttling.
- **Pipeline architecture:** Forward vs. Forward+ (tiled / clustered) vs. deferred vs. visibility-buffer rendering, render graph / frame graph (transient resource aliasing, barrier scheduling), reverse-Z depth buffer, early-Z / Z-prepass, multiple render targets (MRT) and stencil masking, GPU synchronization (barriers, fences, semaphores, swapchain / VSync / VRR / mailbox), shader stages (vertex, tessellation, mesh / task, fragment, compute, ray-tracing shaders), subgroup / wave intrinsics, bindless resources.
- **Submission, culling, and concurrency:** Draw calls, state changes, instancing / batching, GPU-driven rendering, indirect draws, LOD (level of detail), HLOD, impostors, culling (frustum, occlusion, distance, small-object), hierarchical Z-buffer (HZB), streaming, asset compression (GPU block texture formats BCn / ASTC / ETC2, mesh quantization, post-transform vertex cache), shader precompilation / pipeline cache, shader permutations, register pressure / occupancy, async compute, time slicing / amortization, job system / multithreading, data-oriented design / cache locality, memory pools / allocation-free frames, dynamic resolution / upscaling, variable rate shading (VRS).

## Lighting, Global Illumination, Shadows, and Reflections

- **Lighting and light transport:** Physically based rendering (PBR), linear color space, HDR rendering, radiometry (flux, irradiance, radiance) and the rendering equation, global illumination (GI), multi-bounce GI, path tracing, hardware ray tracing / ray queries, BVH / BLAS / TLAS, radiance cache / irradiance cache, dynamic diffuse GI probes (DDGI), surfels, voxel GI, screen-space GI (SSGI), ReSTIR (DI / GI), importance sampling, Multiple Importance Sampling (MIS), low-discrepancy sequences (Sobol, Halton, stratified), next-event estimation, Russian roulette, light probes and spherical harmonics (SH), image-based lighting (IBL), area lights, photometric lights / IES profiles, tiled / clustered lighting, emissive surfaces, caustics, physically based sun and sky intensity.
- **Shadows and occlusion:** Shadow maps, cascaded shadow maps, virtual shadow maps, ray-traced shadows, PCF / PCSS soft shadows, contact shadows, shadow bias / acne / peter-panning, ambient occlusion (SSAO / GTAO / RTAO), specular occlusion, bent normals, capsule shadows.
- **Reflections:** Screen-space reflections (SSR), ray-traced reflections, planar reflections, reflection probes / box projection, glossy reflections, hybrid reflections (screen-space + ray traced + probe fallback).

## Materials, Surfaces, Atmosphere, and Water

- **Materials and shading:** BRDF / BSDF / BTDF / BSSRDF, GGX / microfacet model, multi-scatter / energy compensation and reciprocity, clear coat, sheen, anisotropy, subsurface scattering (SSS), translucency / transmission, thin-film interference, Fresnel, roughness / metalness workflow, normal mapping, parallax occlusion mapping (POM), displacement / tessellation, detail maps, triplanar mapping, texture bombing / anti-tiling, decals, weathering / wear masks, wetness / puddles, snow / dust accumulation, texel density, virtual texturing, scanned / photogrammetry materials, material layering / blending.
- **Atmosphere, volumetrics, and water:** Physically based sky / atmospheric scattering, aerial perspective, volumetric fog / froxels, god rays / light shafts, volumetric clouds, participating media (Henyey-Greenstein phase function, null-scattering / delta tracking), height fog, rain streaks / splashes, FFT ocean, foam / whitecaps, shoreline wetness, underwater scattering / absorption, refraction.

## Virtual Camera, Post-Processing, and Temporal Stability

- **Camera and optics:** Tone mapping (ACES / AgX / PBR Neutral), exposure / eye adaptation, color grading / LUT, white balance, physical camera (aperture, shutter, ISO), depth of field / bokeh, motion blur, bloom / glare, lens flare, chromatic aberration, vignetting, film grain / sensor noise, lens distortion, halation.
- **Anti-aliasing and temporal stability:** Image stability, temporal anti-aliasing (TAA), temporal upscaling (TAAU), MSAA / FXAA / SMAA, ghosting, disocclusion, motion vectors, denoising (SVGF / a-trous), specular aliasing, mip mapping, anisotropic filtering, temporal stability / flicker, blue noise / dithering.

## Geometry, Procedural Worlds, Stylized and XR Rendering, and Graphics QA

- **Geometry and simulation:** Virtualized geometry / meshlets, mesh shaders, ray marching / signed distance fields (SDF) / sphere tracing, alpha to coverage, alpha testing vs. alpha blending, order-independent transparency (OIT), hair and fur strands, cloth simulation, skinning / blend shapes, silhouette detail, beveled edges / edge wear.
- **2D, stylized (NPR), and XR rendering:** Non-photorealistic rendering (cel / toon shading, quantized ramps, outline extrusion / Sobel / Fresnel rim, halftone / hatching), 2D sprite batching, texture atlases, nine-slice scaling, pixel-perfect snapping; stereoscopic / multi-view rendering, foveated rendering, lens distortion and chromatic pre-warp, asynchronous reprojection / timewarp, motion-to-photon latency.
- **Nature and worlds:** Foliage translucency, multi-tier wind animation (trunk, branch, leaf), grass blades, procedural scattering, biome / ecotope rules, tree growth models (space colonization, L-systems), leaf litter, terrain blending, erosion / hydrology.
- **Graphics QA:** Look development, reference matching (photo targets), A/B captures, blind review, visual regression testing, bisecting regressions, GPU frame capture and draw-call inspection.
