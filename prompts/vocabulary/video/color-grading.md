# Color Grading

## Color-Managed Pipelines and Look Architecture

- ACES scene-referred workflow (IDT ingest, working space, RRT/ODT output)
- Camera-log working spaces vs. linear-light exposure-stop grading response
- Color Space Transform (CST) node placement isolating wide-gamut grades
- Technical transform LUTs (log-to-display) vs. creative look LUTs
- Show-LUT design and on-set CDL (slope, offset, power, saturation) sync
- Fixed node-tree order (denoise, balance, look, secondaries, trim)
- Subtractive color-density modeling over additive RGB channel clipping
- Reference-monitor discipline (D65 white, surround bias, viewing flare)
- Color-pipeline roundtrip verification across editorial, VFX, and finish
- Parametric look isolation keeping shot balance separate from print LUTs

## Primary Balance and Continuity Matching

- Three-way lift, gamma, and gain tonal wheels (overlapping tonal zones)
- Log-mode shadow, midtone, and highlight wheels with tunable pivot ranges
- Printer-light offset (uniform linear exposure and neutral balance shifts)
- S-curve contrast and midtone pivot anchoring across dynamic range
- Shot-to-shot continuity matching (black floor, skin luma, neutral gray)
- Split-screen gallery stills and hero-frame anchoring across mixed cameras
- 24-patch color-checker baseline alignment (gray ramp and hue vectors)
- Saturation vs. perceptual vibrance protecting delicate skin-tone hues
- Shadow tinting and highlight warmth balancing for narrative mood arcs

## Secondary Isolation and Sculpting

- 3D HSL and LCH qualifiers (matte extraction with clean denoise and blur)
- Tracked shape masks (grading windows) and soft vignettes sculpting key-to-fill focus
- Inverted-matte secondary grading dimming backgrounds while holding subjects
- Hue-vs-hue, hue-vs-saturation, hue-vs-luminance, and luma-vs-sat curves
- Targeted skin-tone isolation and midtone detail refinement without smear
- Depth-map and object-matte secondary relighting for spatial separation
- Keyframe-animated exposure rides across interior-to-exterior camera pans
- Film-print emulation (photochemical density, toe/shoulder roll-off, halation)
- Gate weave, fine grain structure, and highlight bloom optical finishing
- Temporal and spatial noise reduction staged before high-contrast grades

## Scopes, HDR Trims, and Broadcast Delivery

- Luma waveform monitor auditing exposure spread, blacks, and roll-off
- RGB parade scope diagnosing per-channel black and white color casts
- Vectorscope hue/saturation target and flesh-tone I-line skin reference
- CIE chromaticity scope and RGB histogram auditing gamut boundaries
- IRE false-color overlays verifying middle-gray, skin, and specular stops
- HDR-to-SDR trim passes mapping high-nit masters to 100-nit Rec. 709
- Gamut-compression soft-clipping taming out-of-gamut LED and neon spikes
- Broadcast legal-level and gamut checks (10-bit 64–940 video compliance)
- Blanking, dead-pixel, and flash-pattern QC prior to master delivery
