# Light Transport

## Monte Carlo Path Tracing

- Physically based rendering / PBR
- Linear color space / HDR rendering
- Radiometry (radiant flux, irradiance, radiance, radiant intensity)
- The rendering equation
- Path tracing (draws a picture by following many random light paths through the scene; the more paths, the less grain)
- Samples per pixel / sample count (random light paths averaged per pixel; too few leave speckled noise, more take longer; a denoiser hides it but can blur or flicker)
- Monte Carlo integration
- Importance sampling / Multiple Importance Sampling / MIS
- Low-discrepancy sequences (Sobol, Halton, stratified, Owen scrambling)
- Next-event estimation / NEE
- Russian roulette and bounce limit / ray depth (weak light paths end at random vs. all end after a set number of bounces; if glass turns black, raise the transmission limit)
- Resampled importance sampling / RIS
- ReSTIR DI / GI and stochastic many-light sampling
- Path guiding (learned directional sampling distributions)
- Photon mapping and light tracing (paths start at the lamps, and photon mapping stores them for a camera pass; finds light focused by glass or water that is otherwise noisy)
- Spectral path tracing (wavelength-sampled dispersion and fluorescence)
- Nested dielectrics (IOR priority stack for overlapping refractive media)
- Ray differentials (propagated ray footprints for texture filtering)
- Progressive path-tracing accumulation reset on camera or scene motion
- Firefly luminance clamping and variance-guided adaptive sampling

## Direct Lighting

- Direct lighting
- Shading terminator (the border on a rounded surface where the lit side turns into the dark side)
- Three-point lighting (a key light sets direction and shadows, a weaker fill brightens the shadows, a rim light from behind parts the subject from the background)
- Motivated lighting (every light needs a believable source; a surface brighter than the window or sky that lights it gives away a hidden lamp)
- Directional light vs. point light (parallel rays of constant strength, for the sun, vs. rays that spread and fade, for a lamp; seen from above, only lamp shadows fan out)
- Area lights (LTC / linearly transformed cosines)
- Photometric lights / IES profiles
- Physical light units (lamps in lumens or candela, sunlight in lux, so real values can be reused; set camera exposure to match or the picture turns white or black)
- Tiled / clustered lighting
- Light linking / lighting channels / light layers (a lamp lights only chosen objects, such as a rim light on the character but not the wall; shadow linking picks what blocks the lamp)
- Per-light diffuse and specular control (each lamp's matte and shiny effect is scaled alone, which is not physical; a fill light without shine leaves no telltale glint)
- Emissive material / emission map (all or part of a surface shines in the dark; in game engines, lighting nearby things often needs global illumination; a halo needs bloom)

## Global Illumination

- Global illumination / GI / indirect light (light arriving after one or more bounces off surfaces, not straight from a lamp; without it, unlit areas turn black or need a flat fill)
- Hybrid real-time GI
- Color bleeding (bounced light carries the color of what it hit, so a red wall reddens the floor; if no bounces are computed, a weak colored lamp fakes it)
- Caustics (bright patterns where water, curved glass, or metal focuses light; renderers often skip them; an animated projected pattern can stand in)
- Radiance cache / irradiance cache
- Dynamic diffuse global illumination / DDGI probes
- Light leaking and visibility-weighted probe culling (radiance bleeding through thin geometry from coarse lightmaps, unoccluded probes, or shadow bias)
- Dynamic surfel, voxel, and signed-distance-field GI (real-time multi-bounce indirect irradiance using surface caches without offline baking)
- Voxel Cone Tracing / VCT for multi-bounce diffuse and glossy GI
- Screen-space GI / SSGI
- Light probes / spherical harmonics / SH / baked lightmaps (light stored in advance at points, as a few numbers per point, or on surfaces; too coarse for sharp reflections)
- Lighting scenario (light baked in advance for one state, such as an hour of the day or lamps on, and switched while the game runs)
- Pre-baked multi-direction ambient irradiance light-fields mixed dynamically for flickering canopy light inside interiors and cockpits
- Constant ambient light vs. hemisphere light (one even light on every side vs. sky color from above and ground color from below; either looks flat without a main light)
- Image-based lighting / IBL / dome light (a picture of the whole surroundings acts as the lamp, so objects match the place and metal has something to mirror)

## Captured Light

- Light probe image / HDRI of a place (one omnidirectional image holding real-world brightness; distinct from engine light probes storing light at scene points)
- Chrome ball / mirror ball (a shiny ball photographed on set; its reflection shows the lamps, windows, and dark areas around it)
- Gray ball (a matte ball photographed in the same place; it shows how the light falls on a plain surface)
- Unclipped HDRI (the sun and lamps keep their real strength instead of being cut off at white)
- Sun or lamp taken out of an HDRI (the brightest spot is painted out and a light of matching strength replaces it, so that it can cast shadows and be moved)

## Shadows

- Shadow maps
- Cascaded shadow maps / CSM
- Shadow cascade texel snapping and cascade blending (light-space quantization preventing shimmering edges and seam pops during camera translation)
- Virtual shadow maps
- Ray-traced shadows
- Penumbra and PCF / PCSS soft shadows (the half-lit rim of a shadow widens with distance from the object; PCF blurs it evenly, PCSS widens it)
- Contact shadow (dark shadow right where a thing touches its support; without it the thing seems to float; engines add it as a short-range extra shadow)
- Distance field shadows (ray-marched mesh SDF soft penumbras from closest-approach occlusion ratios)
- Shadow bias / acne / peter-panning / normal-offset bias
- Capsule shadows
- Ray visibility / shadows-only object (an object is hidden from the camera but still casts shadows, shows in mirrors, or gives light, so it can shade a scene unseen)

## Ambient Occlusion

- Ambient occlusion / AO (creases darken where nearby surfaces block ambient light; it should not dim direct light; methods include SSAO, GTAO, RTAO)
- Horizon-based ambient occlusion
- Distance field ambient occlusion (large-scale dynamic sky occlusion traced against scene SDFs)
- Specular occlusion / bent normals

## Reflections

- Screen-space reflections / SSR vs. ray-traced reflections (reuse what is already on screen, so hidden or off-screen things go missing, vs. trace rays to find them at higher cost)
- Planar reflection (the scene drawn again, at extra cost, from a camera mirrored in a flat surface; a puddle shows a car's underside, not just a flipped picture)
- Environment map / environment reflections (a stored picture of the place that shiny things mirror; without it metal looks too dark; with a wrong one a car in a tunnel mirrors the sky)
- Reflection probes and parallax-corrected cubemaps (a box-projected local environment puts near walls in the right place; a plain cubemap treats all as far off)
- Glossy reflections / hybrid reflections
