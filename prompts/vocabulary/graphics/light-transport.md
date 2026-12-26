# Light Transport

## Radiometry, Path Tracing, and Monte Carlo

- Physically based rendering (PBR)
- Linear color space / HDR rendering
- Radiometry (radiant flux, irradiance, radiance, luminous intensity)
- The rendering equation
- Path tracing (draws a picture by following many random light paths through the scene; the more paths, the less grain)
- Monte Carlo integration
- Importance sampling / Multiple Importance Sampling (MIS)
- Low-discrepancy sequences (Sobol, Halton, stratified, Owen scrambling)
- Next-event estimation (NEE)
- Russian roulette
- Resampled importance sampling (RIS)
- ReSTIR (DI / GI) / stochastic many-light sampling
- Path guiding (learned directional sampling distributions)
- Spectral path tracing (wavelength-sampled dispersion and fluorescence)
- Nested dielectrics (IOR priority stack for overlapping refractive media)
- Ray differentials (propagated ray footprints for texture filtering)
- Progressive path-tracing accumulation reset on camera or scene motion
- Firefly luminance clamping and variance-guided adaptive sampling

## Direct Lighting, Composition, and Global Illumination

- Direct lighting
- Shading terminator (the border on a rounded surface where the lit side turns into the dark side)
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
- Voxel Cone Tracing (VCT) for multi-bounce diffuse and glossy GI
- Screen-space GI (SSGI)
- Light probes / spherical harmonics (SH) / baked lightmaps
- Lighting scenario (light baked in advance for one state, such as an hour of the day or lamps on, and switched while the game runs)
- Pre-baked multi-direction ambient irradiance light-fields mixed dynamically for flickering canopy light inside interiors and cockpits
- Image-based lighting (IBL) / prefiltered environment maps (split-sum)

## Captured Light

- Light probe image / HDRI of a place (one all-round picture that holds the true brightness of a real place; not the light probes of a game engine, which store light at points in a scene)
- Chrome ball / mirror ball (a shiny ball photographed on set; its reflection shows the lamps, windows, and dark areas around it)
- Gray ball (a matte ball photographed in the same place; it shows how the light falls on a plain surface)
- Unclipped HDRI (the sun and lamps keep their real strength instead of being cut off at white)
- Sun or lamp taken out of an HDRI (the brightest spot is painted out and a light of matching strength replaces it, so that it can cast shadows and be moved)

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
- Skybox (a cube of pictures around the scene, always drawn at the back, with sky, mountains, and other things the player never reaches)
- Dynamic time-of-day solar ephemeris (continuous sun/moon elevation, sky scattering, shadow angles, and exposure across diurnal cycles)
- Atmospheric scattering (Rayleigh / Mie)
- Aerial perspective
- Volumetric fog / froxels
- Temporal froxel reprojection with blue-noise depth jittering
- Height fog
- God rays / light shafts
- Screen-space radial blur vs. shadow-map volumetric light shafts
- Volumetric clouds
- Participating media
- Henyey-Greenstein phase function
- Extinction / absorption / out-scattering
- Null-scattering / delta tracking / multiple scattering approximation
