# PBR Materials

## Microfacet Theory and Material Lobes

- BRDF / BSDF / BTDF / BSSRDF
- GGX (Trowbridge-Reitz) microfacet distribution
- VNDF importance sampling (view-biased microfacet normal sampling)
- Smith masking-shadowing
- Geometric specular anti-aliasing (curvature-based NDF roughness widening)
- Multi-scatter energy compensation
- Energy conservation and reciprocity
- Fresnel (Schlick approximation)
- Conductor vs. dielectric IOR
- Roughness / metalness workflow
- Specular / glossiness workflow
- Albedo / base color calibration
- Clear coat
- Sheen / retroreflection
- Anisotropy
- Hair and fur BCSDF (curve scattering with longitudinal, azimuthal, and medulla lobes)
- Subsurface scattering (SSS / random-walk / screen-space: light enters skin, wax, or marble, spreads inside, and comes out nearby, which makes the surface look soft)
- Translucency / transmission / transmittance (light enters one side of a thin part, such as an ear, and leaves on the other)
- Thin-film interference / iridescence
- Measured BRDF datasets (gonioreflectometer tabulations)
- Spectral vs. tristimulus RGB rendering error (metamerism and hue drift)
- OpenPBR and MaterialX standardized material interchange

## Surface Detail, Texturing, and Layering

- Normal mapping (a picture of surface directions changes how light falls, but not the shape, so the outline stays flat; tangent-space vs. object-space, MikkTSpace)
- Bump / height maps (a gray picture of heights; used as a bump map it changes only the shading, like a normal map)
- Parallax occlusion mapping (POM)
- Tessellation (the graphics card cuts a coarse shape into many small triangles)
- Displacement mapping (a height picture moves the surface itself, so bumps are real shape; often used with tessellation)
- Detail maps
- Procedural filter-width fading (attenuating micro-relief below pixel footprint)
- Triplanar mapping
- Texture bombing / stochastic anti-tiling
- Decals
- Material layering / height-blend masks
- Virtual texturing
- Scanned / photogrammetry materials
- Delighting (shadows and highlights are removed from a photographed color texture, so that only the lamps of the scene make them; dark stains and shadows are hard to tell apart)

## Weathering, Water, and Organic Surfaces

- Weathering / wear masks
- Wetness / puddles (porosity darkening, roughness reduction)
- Snow / dust accumulation
- FFT ocean
- Directional ocean wave spectra (Phillips, JONSWAP, TMA)
- Multi-cascade FFT ocean tiling (large-swell to capillary-ripple blending)
- Gerstner waves
- Flow maps
- Foam / whitecaps / shoreline wetness
- Rain streaks / splashes
- Underwater scattering / absorption (Beer-Lambert law)
- Refraction / dispersion
- Foliage translucency
- Multi-tier wind animation (trunk, branch, leaf)
- Grass blades / leaf litter
- Terrain blending / splatting
