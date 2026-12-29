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
- Beauty pass vs. utility pass (the finished picture, which its separate light parts must add up to, vs. data such as depth or simulated speed, to drive masks)
- Cryptomatte anti-aliased ID mattes for object, material, and asset pulls
- Depth compositing vs. deep compositing (one distance per pixel, which fails at smoke and hair, vs. many samples per pixel, which merge without extra masks but make huge files)

## Motion Tracking

- 1-point, 2-point, and 4-point corner-pin 2D tracking (optical T/R/S motion recovery from footage, distinct from production shot-status tracking)
- Planar tracking and screen replacement (a flat surface is followed as a whole, by a homography, so a new sign or phone picture takes its perspective; keep old reflections on top)
- Mesh tracking / surface tracking (a grid or optical flow follows bending cloth or skin, so paint fixes and pictures warp along, as by a UV STMap; a planar track slips)
- 3D camera tracking / camera solve / matchmove (camera path and lens are worked out from footage so added things stay put; low reprojection error is good; not shot-status tracking)
- Rigid 6-DOF object tracking (a solid thing's position and turn are found in footage, so CG props stay on it, or a 3D stand-in becomes a mask that turns along)
- Track drift / slipping vs. locked track (an added thing slides off its spot as the picture moves vs. holds it on every frame; a grid laid on the surface shows small slips)
- Stabilize and unstabilize (cancel a thing's motion, do the delicate work while it stands still, then restore the motion; put back only the patch to keep detail)

## Scene Projection

- Matte painting (a painted or assembled picture that extends a real or modeled place)
- Animated matte painting (a still backdrop is cut into layers so water, clouds, or trees can move slightly, all in one wind; fill the gaps they uncover)
- 2.5D compositing / images on cards (flat pictures stand at set depths in 3D space, so a camera move shifts near ones more; cheap, but an edge-on view exposes them)
- Sky replacement (the sky is masked and swapped; match the ground's brightness and color to the new sky, move it with the camera, and check the horizon edge)
- 2.5D camera projection / camera mapping (a picture is cast from a camera onto simple geometry; a vertex's UV is where that camera sees it; big faces warp)
- Projection coverage (one picture paints only what its camera saw; a lamp there leaves the rest in shadow; patch hidden and steep surfaces from a second view)
- Baked-in light (light and shadow in a photo, scan, or texture ignore new lamps; scan in soft, even light, light photos to match, or remove the old light)

## Lens Calibration

- Undistort, composite, redistort (straighten lens-bent footage to place layers, then bend only the added parts, as with an STMap, and lay them over the untouched original)
- Lens-grid calibration charts measuring radial and tangential distortion

## Optical Integration

- Integration vs. pasted-on look (an added thing is hidden by nearer things and lit, shadowed, blurred, and grained like the scene vs. seeming to lie on top)
- Foreground and background parts of one effect (smoke, dust, or rain passes in front of, around, and behind a subject; all of it on top reads as pasted on)
- Perspective mismatch (a part seen from another camera tilt, height, or distance than its scene looks pasted in; settle all three before the part is made)
- Black-level and white-point matching (an added part's darkest tones, shadows, and brightest tones are matched to the scene at the same distance before its color is adjusted)
- Matching the light (every layer needs the same light direction, softness, color, and strength, and must dim and flicker in step; matched color alone looks wrong)
- Relighting (new light is worked out for a finished picture from its depth and surface directions; the old light and shadow stay unless removed first)
- Depth map / Z-depth pass (each pixel's distance from the camera as gray, to add haze, focus blur, or objects in between; check whether near is black or white)
- Light wrap (background light is blended onto an added subject's edges so it seems to stand there; spread past the outline, it looks like a glow)
- Chromatic aberration, vignetting, and halation matching (added parts get the footage's color fringes, dark corners, and glow around highlights, or they look shot by another camera)
- Sharpness match / physically matched optical defocus (a part softer or crisper than the rest looks added; Z-defocus blurs by depth; use the lens's bokeh kernel and cat's-eye)
- Motion blur matching (an added object must smear as much as filmed things that fast; use the camera's shutter angle, the share of each frame's time it records)
- Plate-matched film grain and sensor re-grain across luma/chroma channels
- Lens effects last (flare, lens bending, and dark corners arise in the lens, grain in the recording; so give them to new parts after all other work, grain last)
- Differential rendering (only the light and shadow changes an object causes are added, so the filmed background stays untouched)
- Shadow matting (a filmed shadow is taken off its ground as a separate layer and laid on the new ground, bent to fit where the shape differs)

## Delivery Finishing

- Track matte, alpha vs. luma (another layer's opacity vs. its brightness decides where this one shows; for kinetic reveals and animated lower thirds)
- Broadcast title-safe and action-safe overlays with flicker mitigation
- Technical QC checks (NaN/Inf pixels, alpha clamping, edge-pixel tears)
- Viewer gain and gamma check (the display, not the file, is pushed very bright, then very dark, to reveal faults that normal brightness hides, such as holes in a mask)
