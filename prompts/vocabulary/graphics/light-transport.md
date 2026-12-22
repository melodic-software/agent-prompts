# Light Transport

## Radiometry, Path Tracing, and Monte Carlo

- Physically based rendering (PBR)
- Linear color space / HDR rendering
- Radiometry (radiant flux, irradiance, radiance, luminous intensity)
- The rendering equation
- Path tracing
- Hardware ray tracing / ray queries
- Acceleration structures (BVH / BLAS / TLAS)
- Monte Carlo integration
- Importance sampling / Multiple Importance Sampling (MIS)
- Low-discrepancy sequences (Sobol, Halton, stratified)
- Next-event estimation (NEE)
- Russian roulette
- ReSTIR (DI / GI) / stochastic many-light sampling
- Path guiding (learned directional sampling distributions)
- Spectral path tracing (wavelength-sampled dispersion and fluorescence)

## Direct Lighting, Composition, and Global Illumination

- Direct lighting
- Three-point lighting (key, fill, rim)
- Motivated lighting
- Area lights (LTC / linearly transformed cosines)
- Photometric lights / IES profiles
- Tiled / clustered lighting
- Emissive surfaces
- Global illumination (GI) / multi-bounce GI
- Hybrid real-time GI
- Caustics
- Radiance cache / irradiance cache
- Dynamic diffuse GI probes (DDGI)
- Surfels / voxel GI
- Screen-space GI (SSGI)
- Light probes / spherical harmonics (SH) / baked lightmaps
- Image-based lighting (IBL) / prefiltered environment maps (split-sum)

## Shadows, Occlusion, and Reflections

- Shadow maps
- Cascaded shadow maps (CSM)
- Virtual shadow maps
- Ray-traced shadows
- PCF / PCSS soft shadows
- Contact shadows
- Shadow bias / acne / peter-panning / normal-offset bias
- Ambient occlusion (SSAO / GTAO / RTAO)
- Horizon-based ambient occlusion
- Specular occlusion / bent normals
- Capsule shadows
- Screen-space reflections (SSR)
- Ray-traced reflections / planar reflections
- Reflection probes / box projection (parallax correction)
- Glossy reflections / hybrid reflections

## Atmosphere and Participating Media

- Physically based sun and sky intensity
- Atmospheric scattering (Rayleigh / Mie)
- Aerial perspective
- Volumetric fog / froxels
- Height fog
- God rays / light shafts
- Volumetric clouds
- Participating media
- Henyey-Greenstein phase function
- Extinction / absorption / out-scattering
- Null-scattering / delta tracking / multiple scattering approximation
