# Light Transport

## Monte Carlo Path Tracing

- Physically based rendering (PBR)
- Linear color space / HDR rendering
- Radiometry (radiant flux, irradiance, radiance, luminous intensity)
- The rendering equation
- Path tracing (draws a picture by following many random light paths through the scene; the more paths, the less grain)
- Monte Carlo integration
- Importance sampling / Multiple Importance Sampling / MIS
- Low-discrepancy sequences (Sobol, Halton, stratified, Owen scrambling)
- Next-event estimation (NEE)
- Russian roulette
- Resampled importance sampling (RIS)
- ReSTIR DI / GI and stochastic many-light sampling
- Path guiding (learned directional sampling distributions)
- Spectral path tracing (wavelength-sampled dispersion and fluorescence)
- Nested dielectrics (IOR priority stack for overlapping refractive media)
- Ray differentials (propagated ray footprints for texture filtering)
- Progressive path-tracing accumulation reset on camera or scene motion
- Firefly luminance clamping and variance-guided adaptive sampling

## Direct Lighting

- Direct lighting
- Shading terminator (the border on a rounded surface where the lit side turns into the dark side)
- Three-point lighting (key, fill, rim)
- Motivated lighting
- Area lights (LTC / linearly transformed cosines)
- Photometric lights / IES profiles
- Tiled / clustered lighting
- Emissive surface lighting (self-illuminated geometry feeding area-light GI and selective HDR bloom)

## Global Illumination

- Global illumination / multi-bounce GI
- Hybrid real-time GI
- Refractive and reflective caustics (focused light patterns cast through curved transmissive or specular surfaces)
- Radiance cache / irradiance cache
- Dynamic diffuse GI probes (DDGI)
- Light leaking and visibility-weighted probe culling (radiance bleeding through thin geometry from coarse lightmaps, unoccluded probes, or shadow bias)
- Dynamic surfel, voxel, and signed-distance-field GI (real-time multi-bounce indirect irradiance using surface caches without offline baking)
- Voxel Cone Tracing / VCT for multi-bounce diffuse and glossy GI
- Screen-space GI (SSGI)
- Light probes / spherical harmonics / SH / baked lightmaps
- Lighting scenario (light baked in advance for one state, such as an hour of the day or lamps on, and switched while the game runs)
- Pre-baked multi-direction ambient irradiance light-fields mixed dynamically for flickering canopy light inside interiors and cockpits
- Image-based lighting / IBL and prefiltered split-sum environment maps

## Captured Light

- Light probe image / HDRI of a place (one all-round picture that holds the true brightness of a real place; not the light probes of a game engine, which store light at points in a scene)
- Chrome ball / mirror ball (a shiny ball photographed on set; its reflection shows the lamps, windows, and dark areas around it)
- Gray ball (a matte ball photographed in the same place; it shows how the light falls on a plain surface)
- Unclipped HDRI (the sun and lamps keep their real strength instead of being cut off at white)
- Sun or lamp taken out of an HDRI (the brightest spot is painted out and a light of matching strength replaces it, so that it can cast shadows and be moved)

## Shadows

- Shadow maps
- Cascaded shadow maps (CSM)
- Shadow cascade texel snapping and cascade blending (light-space quantization preventing shimmering edges and seam pops during camera translation)
- Virtual shadow maps
- Ray-traced shadows
- PCF / PCSS soft shadows
- Contact shadows
- Distance field shadows (ray-marched mesh SDF soft penumbras from closest-approach occlusion ratios)
- Shadow bias / acne / peter-panning / normal-offset bias
- Capsule shadows

## Ambient Occlusion

- Ambient occlusion (SSAO / GTAO / RTAO)
- Horizon-based ambient occlusion
- Distance field ambient occlusion (large-scale dynamic sky occlusion traced against scene SDFs)
- Specular occlusion / bent normals

## Reflections

- Screen-space reflections (SSR)
- Ray-traced reflections / planar reflections
- Reflection probes and parallax-corrected cubemaps (box-projected local environment reflections)
- Glossy reflections / hybrid reflections
