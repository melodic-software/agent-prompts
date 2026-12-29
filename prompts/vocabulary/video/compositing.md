# Compositing

## Linear Compositing

- Scene-referred 32-bit float linear compositing preserving HDR energy
- Wide-gamut ACEScg linear blending across live plates and CG renders
- Unpremultiply-grade-premultiply discipline preventing alpha fringe halos
- Porter-Duff over, in, and out vs. add / plus vs. screen (layers go on top, inside, or outside a matte vs. sum light vs. brighten up to white; dark smoke needs over)
- Disjoint-over and conjoint-over merges for shared-edge alpha seams
- Concatenated 2D/3D transforms avoiding multi-pass resampling softness
- Bounding-box / BBox hygiene and overscan ROI margins for filter kernels
- Render layer vs. render pass / AOV (some objects rendered alone and redone alone vs. one picture split into parts, such as color, shadow, and reflection, to be mixed later)
- Light groups (each lamp or set of lamps gets its own rendered image; they add up to the full picture, so strength and color change without a re-render)
- Cryptomatte anti-aliased ID mattes for object, material, and asset pulls
- Depth compositing vs. deep compositing (one distance per pixel, which fails at smoke and hair, vs. many samples per pixel, which merge without extra masks but make huge files)

## Matte Isolation

- Chroma keying / green screen / blue screen (a backdrop is removed, often by color difference, where green or blue exceeds other colors; light it evenly, and keep its color off people)
- Chroma key suit / green suit (a helper or body part in the key color moves things in shot, then is removed; also film the scene without it, to fill the gap)
- Luma key vs. saturation key vs. difference key (picks by brightness, such as fire on black, vs. by color strength vs. by what differs from a clean plate, the same view left empty)
- Core matte vs. edge matte (a solid inner mask keeps the body opaque vs. a soft outer mask holds hair and blur; one mask for both leaves holes or bad edges)
- Garbage matte vs. holdout matte (rough mask that removes clutter vs. one that cuts a layer where something nearer covers it; in keying, the latter protects the subject)
- Multi-pass keying (a badly lit green or blue screen gets a separate key for each shade, and what each key removes adds up; one setting leaves noise behind)
- Color spill vs. despill / spill suppression (backdrop light tints edges and shiny parts vs. that tint is removed; removal can shift skin tones and darken edges, so correct after)
- Additive keying preserving translucent glass, glare, and smoke detail
- Trimap vs. coarse mask (what a matting tool starts from: sure subject, sure background, and an unsure band, such as hair, vs. one rough shape it refines)
- Roto / rotoscoped matte (a subject is cut out with hand-traced outlines; one shape per limb or part, moved by tracking, takes less redrawing than one whole outline)
- Feathering / soft mask edge (the edge of a mask fades out over some pixels; set the width point by point, wide where the subject is blurred, narrow where it is sharp)
- Procedural edge extension and pixel-smear recovery for matte fringes
- Test over contrasting backgrounds (view a cut-out over black, white, gray, and a strong color in turn; a halo or hole that one hides shows on another)

## Paint Cleanup

- Object and effect removal (erase its shadow, reflections, and light too, and undo what it pushed or pressed, or the picture still shows traces of what is gone)
- Paint-out / rig removal (erasing a wire or support means rebuilding what it hid in each frame, from a clean plate, other frames, or nearby pixels)
- Clean plate (the same view recorded without the subject, to fill the hole when it is removed; if none was shot, it is rebuilt from other frames)
- Tracked patch vs. frame-by-frame paint (one clean piece, often from another frame, is locked to the moving surface vs. a new repair in every frame, which can flicker)

## Motion Tracking

- 1-point, 2-point, and 4-point corner-pin 2D tracking (optical T/R/S motion recovery from footage, distinct from production shot-status tracking)
- Planar tracking and screen replacement (a flat surface is followed as a whole, by a homography, so a new sign or phone picture takes its perspective; keep old reflections on top)
- Optical-flow UV STMap warping for non-rigid cloth and skin paint fixes
- 3D camera tracking / camera solve / matchmove (camera path and lens are worked out from footage so added things stay put; low reprojection error is good; not shot-status tracking)
- Rigid 6-DOF object tracking aligning CG props inside moving plates
- Track drift / slipping vs. locked track (an added thing slides off its spot as the picture moves vs. holds it on every frame; a grid laid on the surface shows small slips)
- Stabilize and unstabilize (cancel a thing's motion, do the delicate work while it stands still, then restore the motion; put back only the patch to keep detail)

## Scene Projection

- Matte painting (a painted or assembled picture that extends a real or modeled place)
- Animated matte painting (a still backdrop is cut into layers so water, clouds, or trees can move slightly, all in one wind; fill the gaps they uncover)
- Sky replacement (the sky is masked and swapped; match the ground's brightness and color to the new sky, move it with the camera, and check the horizon edge)
- 2.5D camera projection / camera mapping (a picture is cast from a camera onto simple geometry; a vertex's UV is where that camera sees it; big faces warp)
- Projection coverage (one picture paints only what its camera saw; hidden or steeply angled surfaces need a patch from a second view)
- Baked-in light (light and shadow in a photo, scan, or texture ignore new lamps; scan in soft, even light, light photos to match, or remove the old light)

## Lens Calibration

- Undistort, composite, redistort (straighten lens-bent footage to place layers, then bend only the added parts, as with an STMap, and lay them over the untouched original)
- Lens-grid calibration charts measuring radial and tangential distortion

## Optical Integration

- Integration vs. pasted-on look (an added thing is hidden by nearer things and lit, shadowed, blurred, and grained like the scene vs. seeming to lie on top)
- Perspective mismatch (a part seen from another camera tilt, height, or distance than its scene looks pasted in; settle all three before the part is made)
- Black-level and white-point matching (an added part's darkest tones, shadows, and brightest tones are matched to the scene at the same distance before its color is adjusted)
- Matching the light (every layer needs the same light direction, softness, color, and strength; matching color alone still looks unnatural)
- Relighting (new light is worked out for a finished picture from its depth and surface directions; the old light and shadow stay unless removed first)
- Depth map / Z-depth pass (each pixel's distance from the camera as gray, to add haze, focus blur, or objects in between; check whether near is black or white)
- Light wrap (background light is blended onto an added subject's edges so it seems to stand there; spread past the outline, it looks like a glow)
- Chromatic aberration, vignetting, and halation matching (added parts get the footage's color fringes, dark corners, and glow around highlights, or they look shot by another camera)
- Physically matched optical defocus (bokeh kernel, cat's-eye, Z-defocus)
- Motion blur matching (an added object must smear as much as filmed things that fast; use the camera's shutter angle, the share of each frame's time it records)
- Plate-matched film grain and sensor re-grain across luma/chroma channels
- Lens effects last (flare, lens bending, and dark corners arise in the lens, grain in the recording; so give them to new parts after all other work, grain last)
- Differential rendering (only the light and shadow changes an object causes are added, so the filmed background stays untouched)
- Shadow matting (a filmed shadow is taken off its ground as a separate layer and laid on the new ground, bent to fit where the shape differs)

## Delivery Finishing

- Kinetic track mattes, alpha/luma reveals, and animated lower thirds
- Broadcast title-safe and action-safe overlays with flicker mitigation
- Technical QC checks (NaN/Inf pixels, alpha clamping, edge-pixel tears)
- Viewer gain and gamma check (the display, not the file, is pushed very bright, then very dark, to reveal faults that normal brightness hides, such as holes in a mask)
