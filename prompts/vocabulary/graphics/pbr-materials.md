# PBR Materials

## Microfacet Theory

- BRDF / BSDF / BTDF / BSSRDF
- GGX Trowbridge-Reitz microfacet distribution
- Lambertian vs. rough diffuse BRDFs (uniform diffuse vs. Burley and energy-preserving Oren-Nayar grazing retroreflection)
- VNDF importance sampling (view-biased microfacet normal sampling)
- Smith masking-shadowing
- Geometric and normal-map specular anti-aliasing (Toksvig mip-length roughness widening and Kaplanyan screen-space NDF filtering)
- Multi-scatter energy compensation
- Energy conservation and reciprocity
- Fresnel Schlick approximation and base reflectance `F0` (grazing-angle reflectance ramp from dielectric or conductor base values)
- Conductor vs. dielectric IOR
- Roughness / metalness workflow
- Specular / glossiness workflow
- Albedo / base color calibration
- Measured BRDF datasets (gonioreflectometer tabulations)
- Spectral vs. tristimulus RGB rendering error (metamerism and hue drift)
- OpenPBR and MaterialX standardized material interchange

## Material Lobes

- Clear coat
- Sheen / retroreflection
- Anisotropy
- Hair and fur BCSDF (curve scattering with longitudinal, azimuthal, and medulla lobes)
- Subsurface scattering (SSS / random-walk / screen-space: light enters skin, wax, or marble, spreads inside, and comes out nearby, which makes the surface look soft)
- Translucency / transmission / transmittance (light enters one side of a thin part, such as an ear, and leaves on the other)
- Thin-film interference / iridescence

## Surface Texturing

- Normal mapping (surface-direction map alters lighting without changing geometry, keeping silhouettes flat; tangent-space vs. object-space, MikkTSpace)
- Bump / height maps (a gray picture of heights; used as a bump map it changes only the shading, like a normal map)
- Parallax occlusion mapping / POM
- Tessellation (the graphics card cuts a coarse shape into many small triangles)
- Displacement mapping (a height picture moves the surface itself, so bumps are real shape; often used with tessellation)
- Detail maps and macro-micro material variation (tiling high-frequency normal and micro-roughness breakup layered over macro masks)
- Procedural filter-width fading (attenuating micro-relief below pixel footprint)
- Triplanar mapping
- Rest position / pinned vs. swimming texture (coordinates stored from one undeformed pose ride along vs. are recomputed each frame, so the picture slides)
- Texture bombing / stochastic anti-tiling
- Deferred and D-Buffer decals vs. mesh decals (volume-projected G-buffer or pre-lighting buffer overlays vs. surface-hugging geometry strips)
- Material layering / height-blend masks
- Sparse virtual texturing vs. runtime virtual texturing (paged offline megatexture streaming vs. on-the-fly cached procedural terrain shading)
- Scanned / photogrammetry materials
- Delighting (removes shadows and highlights from photographed albedo so only scene lights cast them; dark stains and shadows are hard to separate)

## Surface Weathering

- Weathering, patina, and specular break-up masks (micro-roughness variation, convex edge wear, and cavity grime disrupting uniform surfaces)
- Wetness / puddles (porosity darkening, roughness reduction)
- Snow / dust accumulation

## Water Shading

- FFT ocean
- Directional ocean wave spectra (Phillips, JONSWAP, TMA)
- Multi-cascade FFT ocean tiling (large-swell to capillary-ripple blending)
- Gerstner waves
- Flow maps
- Foam / whitecaps / shoreline wetness
- Rain streaks / splashes
- Underwater scattering / absorption (Beer-Lambert law)
- Refraction / dispersion

## Natural Surfaces

- Foliage translucency
- Multi-tier wind animation (trunk, branch, leaf)
- Grass blades / leaf litter
- Terrain blending / splatting
