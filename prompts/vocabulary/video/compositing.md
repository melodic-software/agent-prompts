# Compositing

## Linear Compositing

- Scene-referred 32-bit float linear compositing preserving HDR energy
- Wide-gamut ACEScg linear blending across live plates and CG renders
- Unpremultiply-grade-premultiply discipline preventing alpha fringe halos
- Porter-Duff merge math vs. screen blending (over, under, in/mask, out/stencil, and plus vs. screen)
- Disjoint-over and conjoint-over merges for shared-edge alpha seams
- Concatenated 2D/3D transforms avoiding multi-pass resampling softness
- Bounding-box / BBox hygiene and overscan ROI margins for filter kernels
- Render passes / AOVs (one picture put out in separate parts, such as diffuse, specular, reflection, SSS, and emission, to be mixed later)
- Cryptomatte anti-aliased ID mattes for object, material, and asset pulls
- Deep compositing (multi-sample Z-depth holdouts for hair and smoke)

## Matte Isolation

- Chroma keying (color-difference green/blue extraction and screen balance)
- Luma keying, saturation keying, and clean-plate difference extraction
- Core matte vs. soft-edge matte split preserving fine hair and motion blur
- Edge despill and spill-suppression luminance recovery on screen bounce
- Additive keying preserving translucent glass, glare, and smoke detail
- Articulated rotoscoping (hierarchical splines driven by planar tracks)
- Motion-blur shutter-matched roto edges and per-edge variable feathering
- Procedural edge extension and pixel-smear recovery for matte fringes
- Garbage mattes and holdout mattes isolating active keying regions

## Paint Cleanup

- Clean-plate synthesis, wire/rig removal, and frame-offset patch paint

## Motion Tracking

- 1-point, 2-point, and 4-point corner-pin 2D tracking (optical T/R/S motion recovery from footage, distinct from production shot-status tracking)
- Planar surface tracking (homography screen inserts and set extensions)
- Optical-flow UV STMap warping for non-rigid cloth and skin paint fixes
- 3D camera matchmove tracking solves (focal length, backplate, and reprojection error recovering camera motion for CG integration, distinct from production status tracking)
- Rigid 6-DOF object tracking aligning CG props inside moving plates
- Match-move stabilization, grain-preserving match-back, and overscan pad

## Scene Projection

- Matte painting (a painted or assembled picture that extends a real or modeled place)
- 2.5D camera projection / camera mapping (a picture is cast from a camera onto simple geometry; a vertex's UV is where that camera sees it; big faces warp)
- Projection coverage (one picture paints only what its camera saw; hidden or steeply angled surfaces need a patch from a second view)
- Baked-in light (a projected photograph keeps the sun it was taken under, so one light direction is agreed before any is shot)

## Lens Calibration

- Undistort-composite-redistort lens workflow via radial STMap parity
- Lens-grid calibration charts measuring radial and tangential distortion

## Optical Integration

- Black-level, white-point, and shadow-density matching to live plates
- Atmospheric aerial perspective and Z-depth haze on distant CG layers
- Background-driven light wrap bleeding plate radiance over silhouettes
- Chromatic aberration, vignetting, and optical halation element matching
- Physically matched optical defocus (bokeh kernel, cat's-eye, Z-defocus)
- Plate-matched film grain and sensor re-grain across luma/chroma channels
- Differential rendering (only the light and shadow changes an object causes are added, so the filmed background stays untouched)

## Delivery Finishing

- Kinetic track mattes, alpha/luma reveals, and animated lower thirds
- Broadcast title-safe and action-safe overlays with flicker mitigation
- Technical QC checks (NaN/Inf pixels, alpha clamping, edge-pixel tears)
