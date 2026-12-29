# PBR Materials

## Microfacet Theory

- Specular vs. diffuse reflection (mirror-like shine, tight on smooth things and wide on rough, that moves with the viewer vs. light scattered all ways in the surface's color)
- BRDF / BSDF / BTDF / BSSRDF
- GGX Trowbridge-Reitz microfacet distribution
- Lambertian vs. rough diffuse BRDFs (uniform diffuse vs. Burley and energy-preserving Oren-Nayar grazing retroreflection)
- VNDF importance sampling (view-biased microfacet normal sampling)
- Smith masking-shadowing
- Geometric and normal-map specular anti-aliasing (Toksvig mip-length roughness widening and Kaplanyan screen-space NDF filtering)
- Split-sum approximation / prefiltered environment map (fast reflections: surroundings blurred in advance for each roughness, plus a small lookup table; at low angles they lose their long stretch)
- Multi-scatter energy compensation
- Energy conservation and reciprocity
- Fresnel Schlick approximation and base reflectance `F0` (grazing-angle reflectance ramp from dielectric or conductor base values)
- Metal vs. nonmetal / conductor vs. dielectric (metal shows its color only in reflections vs. paint keeps its own under an untinted shine; add shine by less roughness, not more metalness)
- Roughness / metalness workflow (one map says metal or not, nearly always 0 or 1; another blurs reflections from mirror to matte: raise it if a surface looks too shiny)
- Specular / glossiness workflow
- Albedo / base color calibration (a surface's own color without light or shadow, set to measured values; view it unlit to find shadows baked in by mistake)
- Measured BRDF datasets (gonioreflectometer tabulations)
- Spectral vs. tristimulus RGB rendering error (metamerism and hue drift)
- OpenPBR and MaterialX standardized material interchange

## Material Lobes

- Clear coat (a thin, clear, glossy layer adds a second reflection of its own, as on lacquered wood or over the color and metal flakes of car paint)
- Sheen / cloth fuzz (tiny fibers catch light at the edges and send some of it back; without this layer, dark fabric looks like smooth plastic)
- Anisotropy / anisotropic reflection (fine grooves or fibers stretch the shine across the grain, as on brushed metal, hair, or satin; name the grain direction)
- Glints / sparkle (tiny mirror-like facets in snow, glitter, or car paint blink as the view or light moves; a smooth highlight or fixed dots miss this)
- Retroreflection (light goes back to where it came from, so road signs, safety vests, and animal eyes flare only for a viewer beside the lamp)
- Hair and fur BCSDF (curve scattering with longitudinal, azimuthal, and medulla lobes)
- Subsurface scattering (SSS / random-walk / screen-space: light enters skin, wax, or marble, spreads inside, and comes out nearby, which makes the surface look soft)
- Plastic look (skin, marble, or leaves seem molded from plastic: the shine is too even or no light enters them; vary roughness, add subsurface scattering)
- Translucency / transmission / transmittance (light enters one side of a thin part, such as an ear, and leaves on the other)
- Refraction and index of refraction / IOR (clear matter bends the view behind it, more as the number rises: air 1.0, water 1.33, glass 1.5; lowering opacity bends nothing)
- Volume absorption / attenuation color (tinted glass, gems, or drinks take color with depth, so thick parts look darker than thin ones; a surface tint cannot show this)
- Thin-walled vs. solid material (a sheet with no inside, like a window, lets light straight through vs. a closed shape, like a lens, bends it; needs a mesh without holes)
- Rough transmission / frosted glass (tiny bumps scatter the light passing through, so the view behind blurs; raise roughness, as lower opacity only fades the glass)
- Thin-film interference / iridescence
- Dispersion (glass bends each color by a slightly different amount, so prisms and gems show rainbow fringes; soap-bubble colors are thin-film instead)

## Surface Texturing

- Procedural texture vs. image texture (a formula, often layered noise, gives detail at any zoom vs. a painted or photographed picture, easier to control but blurred up close)
- Normal mapping (surface-direction map alters lighting, not geometry, so the mesh outline stays the same; tangent-space vs. object-space, MikkTSpace)
- Bump / height maps (a gray picture of heights; used as a bump map it changes only the shading, like a normal map)
- Parallax occlusion mapping / POM
- Interior mapping (a shader draws rooms behind a flat window that shift as the camera passes, so city buildings gain depth without modeled rooms)
- Tessellation (the graphics card cuts a coarse shape into many small triangles)
- Displacement mapping (a height picture moves the surface itself, so bumps are real shape; often used with tessellation)
- Detail maps and macro-micro material variation (tiling high-frequency normal and micro-roughness breakup layered over macro masks)
- Procedural filter-width fading (attenuating micro-relief below pixel footprint)
- Triplanar mapping
- Real-world texture scale / physical size (how big the bricks, weave, or grain are, not how sharp; oversized bricks make a house look like a toy; recheck after resizing a model)
- Rest position / pinned vs. swimming texture (coordinates stored from one undeformed pose ride along vs. are recomputed each frame, so the picture slides)
- Tileable / seamless texture (opposite edges match, so copies side by side show no seam; a standout spot or uneven brightness still reveals the repeat, so even it out)
- Texture bombing / stochastic anti-tiling
- Deferred and D-Buffer decals vs. mesh decals (a picture laid on a surface: projected from a box into the G-buffer or a pre-lighting buffer vs. carried by thin geometry strips)
- Material layering / height-blend masks
- Proximity mask (distance to the nearest other object as a black-to-white map; drives foam, ripples, dirt, or glow where two things meet)
- Sparse virtual texturing vs. runtime virtual texturing (paged offline megatexture streaming vs. on-the-fly cached procedural terrain shading)
- Scanned / photogrammetry materials
- Delighting (removes shadows and highlights from a photo texture so only scene lights cast them; can mistake stains for shade; shoot in overcast light)

## Surface Weathering

- Surface imperfections / specular break-up vs. weathering / patina (faint smudges and fine scratches in the roughness map break up the shine, even on a new thing, vs. rust, chips, and stains that show age)
- Wetness / puddles / wet map (water darkens matter by its porosity and lowers roughness, but hardly changes smooth glass or metal; a map records where it fades)
- Snow / dust accumulation

## Water Shading

- Procedural water vs. fluid simulation (wave patterns move one sheet, cheap and enough for open sea or a lake, vs. a computed liquid that can splash and flow around things)
- Sum of sines vs. Gerstner waves (both add up many waves; points move only up and down, fit for calm water, vs. also toward each crest, giving rough seas sharp peaks)
- Swell vs. wind waves / chop (long, slow waves from distant wind, which say open ocean, vs. short, steep local ones; set size and direction for each)
- FFT ocean
- Directional ocean wave spectra (Phillips, JONSWAP, TMA: formulas turn wind, and in the last two fetch, the distance it blew over water, into a mix of wave sizes)
- Multi-cascade FFT ocean tiling (large-swell to capillary-ripple blending)
- Flow maps
- Foam / whitecaps / shoreline wetness
- Rain streaks / splashes
- Texture-space simulation / UV-space simulation (drips, sweat, or frost are computed flat in the model's UV layout and shown as wetness and shading, not real liquid)
- Snell's window and total internal reflection (from under water, the world above shrinks to a bright circle overhead; around it the surface is dark or mirrors what is below)
- Underwater scattering / absorption (Beer-Lambert law: with distance red fades first and contrast drops; do not lay one flat blue tint over the scene)

## Natural Surfaces

- Foliage translucency
- Multi-tier wind animation (trunk, branch, leaf)
- Grass blades / leaf litter
- Terrain blending / splatting
- Lava crust (cooling lava carries dark plates that drift and split, so glow shows mostly in the cracks; one orange scrolling texture looks false)
