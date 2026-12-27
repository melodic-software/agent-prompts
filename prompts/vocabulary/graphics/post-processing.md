# Post-Processing

## Virtual Camera Optics

- Physical camera (aperture, shutter speed, ISO)
- Field of view / FOV
- Exposure / eye adaptation

## Tone Mapping

- Tone mapping (ACES / AgX / PBR Neutral)
- Local exposure and local tone mapping (edge-aware multi-scale luminance compression preserving shadow and highlight detail together)
- Color grading / LUT / white balance
- Compact HDR render-target quantization and blue-noise dithering (breaking 8-bit display and `R11G11B10_FLOAT` banding with high-frequency spatiotemporal noise)

## Optical Effects

- Depth of field, circle of confusion, and optical bokeh (spherical vs. squeezed anamorphic aperture kernels)
- Near-field CoC tile dilation and scatter-as-gather bokeh (preventing blocky halos where out-of-focus foreground overlaps sharp backgrounds)
- Camera vs. per-object motion blur (velocity-buffer gather reconstruction separating camera motion from deforming geometry)
- Bloom / glare / lens flare / halation
- Karis-average progressive downsample-upsample bloom pyramid (firefly suppression)
- Chromatic aberration / vignetting / lens distortion
- Film grain / sensor noise

## Temporal Stability

- Temporal anti-aliasing / TAA and temporal upscaling / TAAU
- MSAA / FXAA / SMAA
- Velocity buffers and vertex-deformation motion vectors (encoding rigid and shader-displaced per-pixel motion to prevent temporal ghosting)
- Disocclusion boiling and reactive masks (temporal history rejection weights mitigating fizz on uncovered pixels, particles, and translucency)
- Neighborhood clamping / variance clipping
- Hard camera-cut temporal-history flush (discontinuity reset across cuts)
- Spatial-temporal denoising (SVGF / a-trous)
- Denoiser albedo demodulation/remodulation with normal/depth edge-stopping weights
- AOV mask-preserving denoising (exempting fine strands or facets from blur)
- Specular aliasing / mip mapping / anisotropic filtering
- Temporal flicker / shimmer

## Lookdev Graphics QA

- Look development / reference matching / A/B captures / blind review
- Wedge (one setting is raised in small, labeled steps on the same frame and the best is picked by eye; settings that affect each other need a grid)
- Look hypothesis (say what a visual change should achieve and how that will be judged, then change one thing and compare before and after)
- Neutral turntable (rotates in calibrated neutral light with color chart and gray/chrome balls; checks isolated look, not gameplay readability or frame budget)
- Two versions in one light vs. one version in several lights (shows whether the model got better vs. whether it holds up when the light changes)
- Clay render (plain material without albedo or roughness maps to judge geometry and silhouette; hides map faults unless normal maps stay active)
- Light rig rotation (all lamps turn around the model together, to see how it holds up from every side)
- Visual regression testing / bisecting regressions
- GPU frame capture (all graphics commands of one picture are recorded, so that each step can be inspected later)
