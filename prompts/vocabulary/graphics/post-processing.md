# Post-Processing

## Virtual Camera Optics

- Physical camera (aperture, shutter speed, ISO)
- Field of view / FOV
- Auto exposure / eye adaptation (the picture adjusts itself as the light changes; too slow looks blown out or gloomy, too fast jitters, so set speed and limits)

## Tone Mapping

- Tone mapping (ACES, AgX, PBR Neutral: fits a scene's wide brightness range to a screen; if highlights burn out, check this curve before the lights)
- Path to white (the brighter a colored light, the whiter it is shown, so a beam gets a white core and a colored glow instead of one flat color)
- Local exposure and local tone mapping (edge-aware multi-scale luminance compression preserving shadow and highlight detail together)
- Color grading / LUT / white balance
- Compact HDR render-target quantization and blue-noise dithering (breaking 8-bit display and `R11G11B10_FLOAT` banding with high-frequency spatiotemporal noise)

## Optical Effects

- Depth of field vs. circle of confusion (how deep the sharp zone is, shrinking with a wide lens opening or a near subject, vs. the disc that each point outside it blurs into)
- Depth of field as a scale cue (strong blur in front of and behind the subject makes a scene look like a tiny model; keep giants and wide vistas mostly sharp)
- Bokeh (the look of out-of-focus parts, above all the discs that lights become: round or angular like the lens opening, oval with an anamorphic lens)
- Near-field CoC tile dilation and scatter-as-gather bokeh (preventing blocky halos where out-of-focus foreground overlaps sharp backgrounds)
- Camera vs. per-object motion blur (the whole view smears vs. only what moves, bending parts included, gathered from a velocity buffer; set and test each alone)
- Vector blur vs. accumulation motion blur (each pixel smears in a straight line, wrong on spinning wheels, vs. many moments of one frame averaged; too few show as steps)
- Motion blur added in post (smear computed from tracked motion, for footage choppy from a fast shutter or a speed-up; check spray and crossing things for errors)
- Blur before tone mapping (motion blur, defocus, and bloom use the unclipped light values, so that a moving lamp leaves a bright streak, not a muddy smear)
- Bloom / glow (light seems to spill past the edges of very bright areas, so they look brighter than the screen can show; easily overdone)
- Karis-average progressive downsample-upsample bloom pyramid (firefly suppression)
- Halation (light bounces back off the film base and leaves a soft, often reddish halo around very bright spots and edges; part of a film look)
- Lens flare (strong light bouncing inside a lens adds streaks, haze, and a row of ghost spots through the picture's center; a covered light causes none)
- Camera lens effect / lens hit (drops, dust, or debris strike the lens and partly block the view, which puts the viewer inside the event; keep it brief)
- Chromatic aberration / color fringing (a lens fails to bring all colors to one point, so borders of light and dark get colored rims; added to look filmed, removed to look clean)
- Vignetting / vignette (the corners are darker than the middle, as with a real lens; it pulls the eye inward, so avoid it where the edges hold information)
- Lens distortion / barrel vs. pincushion (straight lines bow outward, common in wide lenses, vs. inward; a render added to filmed footage needs the same bend to blend in)
- Film grain / sensor noise
- Predistortion / pre-compensation (a source is altered beforehand in the opposite way to a known later change, such as by a lens or print, so that the two cancel)

## Temporal Stability

- Temporal anti-aliasing / TAA and temporal upscaling / TAAU
- MSAA / FXAA / SMAA
- Supersampling / SSAA (the picture is drawn larger, then shrunk; smoothest edges without ghosting, but costly, so best for stills and video rendered in advance)
- Velocity buffers and vertex-deformation motion vectors (encoding rigid and shader-displaced per-pixel motion to prevent temporal ghosting)
- Motion vectors vs. optical flow (the renderer's record of moving surfaces, blind to shadows, vs. a guess from two frames that sees shadows but fails at hidden or plain areas)
- Disocclusion boiling and reactive masks (temporal history rejection weights mitigating fizz on uncovered pixels, particles, and translucency)
- Neighborhood clamping / variance clipping
- Hard camera-cut temporal-history flush (discontinuity reset across cuts)
- Spatial-temporal denoising (SVGF, a-trous: grain is smoothed by mixing nearby pixels and earlier frames; check moving edges and fine texture for smears)
- Denoiser albedo demodulation/remodulation with normal/depth edge-stopping weights
- AOV mask-preserving denoising (exempting fine strands or facets from blur)
- Temporal flicker / shimmer / edge chatter (each frame looks fine alone, but edges and fine detail jump between frames; judge masks, denoised renders, and generated video in motion)
- Popping / LOD pop (detail, shape, or pose jumps in one frame where it should change smoothly, as when a simpler model swaps in; blend or cross-fade it)
- Boiling / blotchy noise (too few light samples, reused over many frames, leave blotches that slowly swell and fade; take more samples before smoothing harder)
- Specular aliasing vs. texture aliasing (tiny highlights flash, so raise roughness, vs. far patterns shimmer, so use mip maps, plus anisotropic filtering on slanted surfaces)

## Lookdev Graphics QA

- Side-by-side comparison / A/B comparison / reference matching (copy and reference share framing, pose, and light, and sit next to each other or alternate in one spot, so each difference shows)
- Validation against ground truth (first rebuild a case whose true result is known, such as a photographed scene; a match earns trust in the method only for similar cases)
- Wedge (one setting is raised in small, labeled steps on the same frame and the best is picked by eye; settings that affect each other need a grid)
- Blind comparison / blind review (judges see unlabeled options in random order and are not told which is new, real, or whose, because knowing it pulls the score)
- Two-alternative forced choice / 2AFC (viewers see original and copy and must say which is which, never "unsure"; about half wrong over many tries means they cannot tell)
- Neutral turntable (rotates in calibrated neutral light with color chart and gray/chrome balls; checks isolated look, not gameplay readability or frame budget)
- Two versions in one light vs. one version in several lights (shows whether the model got better vs. whether it holds up when the light changes)
- Clay render (plain material without albedo or roughness maps to judge geometry and silhouette; hides map faults unless normal maps stay active)
- Light rig rotation (all lamps turn around the model together, to see how it holds up from every side)
- Visual regression testing / bisecting regressions
- GPU frame capture (all graphics commands of one picture are recorded, so that each step can be inspected later)
