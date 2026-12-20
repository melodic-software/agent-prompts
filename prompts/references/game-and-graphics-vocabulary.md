# Game Development, Real-Time Graphics, and Audio Vocabulary

Read when designing, building, profiling, or auditing games, interactive simulations, real-time 2D/3D rendering pipelines, shaders, physics, netcode, or spatial audio.

Use these terms as precision conceptual hooks—apply only what fits the target genre, engine, hardware budget, and artistic direction.

## Contents

- [Game Feel, Controls, and Animation](#game-feel-controls-and-animation)
- [Game Design, Loops, and Player Motivation](#game-design-loops-and-player-motivation)
- [Game UI, Responsiveness, and Multiplayer Netcode](#game-ui-responsiveness-and-multiplayer-netcode)
- [Real-Time Rendering Performance](#real-time-rendering-performance)
- [Lighting, Shadows, and Reflections](#lighting-shadows-and-reflections)
- [Materials, Surfaces, Sky, and Water](#materials-surfaces-sky-and-water)
- [Camera, Post-Processing, and Temporal Stability](#camera-post-processing-and-temporal-stability)
- [Geometry, Nature, Audio, and Production QA](#geometry-nature-audio-and-production-qa)

## Game Feel, Controls, and Animation

- **Movement and input forgiveness:** Coyote time, jump buffering, input buffering, air control, variable jump height, apex hang / gravity modulation, fast fall, acceleration curves, deceleration / friction curves, corner correction, ledge forgiveness, step-up / step offset, slope handling, momentum preservation, weight / heft.
- **Combat, feedback, and aiming:** Hitstop, impact frame, screen shake / trauma, juice, feedback layering (sound + visual + haptic), haptics / rumble, adaptive triggers, aim assist / magnetism, input dead zones and response curves, turn rate / sensitivity curves, readability / telegraphing, camera lead / look-ahead, camera damping / smoothing.
- **Animation:** Animation cancelling, animation principles (anticipation, follow-through, overshoot), squash and stretch, easing curves, root motion, motion matching, inverse kinematics (IK) / foot planting, procedural animation, ragdoll / active ragdoll.

## Game Design, Loops, and Player Motivation

- **Loops and systems:** Core loop, meta loop, flow state, emergence, systemic design, mastery curve, difficulty curve / pacing, dynamic difficulty rubber-banding, risk vs. reward, meaningful choice, player agency, player expression, sandbox / toybox, variable reward, intrinsic vs. extrinsic motivation, replayability.
- **World, guidance, and engagement:** Environmental storytelling, ambient life, points-of-interest density, landmarks / navigation magnets (weenies), golden path, breadcrumbing, onboarding / FTUE, teach by doing, diegetic UI, social presence, collections / completionism, daily rhythm / day-night routines, photo mode.

## Game UI, Responsiveness, and Multiplayer Netcode

- **Game interface:** Minimap / compass, waypoints / markers, contextual prompts, controller focus navigation, readable text at distance, safe area / overscan, loading masking (corridors, elevators, fades), accessibility (remapping, subtitles, color-blind modes, motion comfort), localization.
- **Multiplayer and simulation:** Client-side prediction, server reconciliation, network rubber-banding, entity interpolation, extrapolation / dead reckoning, lag compensation / rewind, rollback netcode, authoritative server, tick rate, snapshot compression / delta encoding, interest management / relevancy, jitter buffer, clock synchronization, input-to-photon latency, bandwidth budget, cheat resistance, fixed timestep, floating-point determinism, large-world coordinates / origin rebasing.

## Real-Time Rendering Performance

- **Budgets and bottlenecks:** Frame budget, frame pacing, percentile frame times (p99 / 1% lows), hitches / stutter, CPU-bound vs. GPU-bound, bandwidth-bound / fill-rate-bound, overdraw, profiling / GPU timers, thermal throttling.
- **Submission and culling:** Draw calls, state changes, instancing / batching, GPU-driven rendering, indirect draws, LOD (level of detail), HLOD, impostors, culling (frustum, occlusion, distance, small-object), hierarchical Z-buffer (HZB).
- **Memory, shaders, and concurrency:** Streaming, asset compression (texture, mesh), shader precompilation / pipeline cache, shader permutations, register pressure / occupancy, async compute, time slicing / amortization, job system / multithreading, data-oriented design / cache locality, memory pools / allocation-free frames, dynamic resolution / upscaling, variable rate shading (VRS).

## Lighting, Shadows, and Reflections

- **Lighting:** Physically based rendering (PBR), linear color space, HDR rendering, global illumination (GI), multi-bounce GI, path tracing, hardware ray tracing / ray queries, BVH / BLAS / TLAS, radiance cache / irradiance cache, dynamic diffuse GI probes (DDGI), surfels, voxel GI, screen-space GI (SSGI), ReSTIR (DI / GI), importance sampling, next-event estimation, Russian roulette, light probes, image-based lighting (IBL), area lights, photometric lights / IES profiles, tiled / clustered lighting, emissive surfaces, caustics, physically based sun and sky intensity.
- **Shadows and occlusion:** Shadow maps, cascaded shadow maps, virtual shadow maps, ray-traced shadows, PCF / PCSS soft shadows, contact shadows, shadow bias / acne / peter-panning, ambient occlusion (SSAO / GTAO / RTAO), specular occlusion, bent normals, capsule shadows.
- **Reflections:** Screen-space reflections (SSR), ray-traced reflections, planar reflections, reflection probes / box projection, glossy reflections, hybrid reflections (screen-space + ray traced + probe fallback).

## Materials, Surfaces, Sky, and Water

- **Materials and shading:** BRDF, GGX / microfacet model, multi-scatter / energy compensation, clear coat, sheen, anisotropy, subsurface scattering (SSS), translucency / transmission, thin-film interference, Fresnel, roughness / metalness workflow, normal mapping, parallax occlusion mapping (POM), displacement / tessellation, detail maps, triplanar mapping, texture bombing / anti-tiling, decals, weathering / wear masks, wetness / puddles, snow / dust accumulation, texel density, virtual texturing, scanned / photogrammetry materials, material layering / blending.
- **Atmosphere and water:** Physically based sky / atmospheric scattering, aerial perspective, volumetric fog / froxels, god rays / light shafts, volumetric clouds, participating media, height fog, rain streaks / splashes, FFT ocean, foam / whitecaps, shoreline wetness, underwater scattering / absorption, refraction.

## Camera, Post-Processing, and Temporal Stability

- **Camera and optics:** Tone mapping (ACES / AgX), exposure / eye adaptation, color grading / LUT, white balance, physical camera (aperture, shutter, ISO), depth of field / bokeh, motion blur, bloom / glare, lens flare, chromatic aberration, vignetting, film grain / sensor noise, lens distortion, halation.
- **Anti-aliasing and stability:** Image stability, temporal anti-aliasing (TAA), temporal upscaling (TAAU), MSAA / FXAA / SMAA, ghosting, disocclusion, motion vectors, denoising (SVGF / a-trous), specular aliasing, mip mapping, anisotropic filtering, temporal stability / flicker, blue noise / dithering.

## Geometry, Nature, Audio, and Production QA

- **Geometry and simulation:** Virtualized geometry / meshlets, mesh shaders, alpha to coverage, alpha testing vs. alpha blending, order-independent transparency, hair and fur strands, cloth simulation, skinning / blend shapes, silhouette detail, beveled edges / edge wear.
- **Nature and worlds:** Foliage translucency, multi-tier wind animation (trunk, branch, leaf), grass blades, procedural scattering, biome / ecotope rules, tree growth models (space colonization, L-systems), leaf litter, terrain blending, erosion / hydrology.
- **Audio:** Spatial audio / HRTF, occlusion / obstruction, reverb zones / convolution reverb, Doppler effect, ambience beds, randomized pitch/volume variation, audio LOD, adaptive / dynamic music, sound priority / voice limiting.
- **Production and QA:** Kill switches / feature flags, A/B captures, blind review, reference matching (photo targets), look development, telemetry / heatmaps, playtesting, crash reporting, bisecting regressions, visual regression testing.
