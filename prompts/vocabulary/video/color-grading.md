# Color Grading

## Color Pipeline Architecture

- ACES scene-referred workflow (IDT ingest, working space, Output Transform, which ACES 1 split into RRT and ODT)
- Log footage (video stored to keep detail in shadows and highlights; it looks flat and washed out, so convert it for the display before judging it)
- Camera-log working spaces vs. linear-light exposure-stop grading response
- Color Space Transform / CST node placement isolating wide-gamut grades
- Technical log-to-display transform LUTs vs. creative look LUTs
- Show-LUT design and on-set CDL sync (slope, offset, power, saturation)
- Fixed node-tree order (denoise, balance, look, secondaries, trim)
- Subtractive color-density modeling over additive RGB channel clipping
- Reference-monitor discipline (D65 white, surround bias, viewing flare)
- Color-pipeline roundtrip verification across editorial, VFX, and finish
- Gamma shift (the same video looks paler or darker in another player, often from a missing or misread color tag; tag every export, then compare players)
- Parametric look isolation keeping shot balance separate from print LUTs

## Primary Grading

- Three-way lift, gamma, and gain tonal wheels (overlapping tonal zones)
- Log-mode shadow, midtone, and highlight wheels with tunable pivot ranges
- Printer-light offset (uniform linear exposure and neutral balance shifts)
- S-curve contrast and midtone pivot anchoring across dynamic range
- Local contrast vs. global contrast (between neighboring areas vs. between the whole picture's lights and darks; too much of the first looks overprocessed)
- Lifted blacks vs. crushed blacks (the darkest tones are raised to gray, which looks milky, vs. many dark tones merge into pure black, so detail is lost)
- Shot-to-shot continuity matching (black floor, skin luma, neutral gray)
- Split-screen gallery stills and hero-frame anchoring across mixed cameras
- 24-patch color-checker baseline alignment (gray ramp and hue vectors)
- Saturation vs. perceptual vibrance protecting delicate skin-tone hues
- Shadow tinting and highlight warmth balancing for narrative mood arcs

## Secondary Grading

- Primary vs. secondary correction (the whole picture changes vs. only one color range or one area; get the whole right first, then the parts)
- Qualifier / HSL or 3D qualifier (a mask, or matte, made from a chosen range of hue, saturation, or brightness; clean and blur it, or its edges may flicker)
- Tracked shape-mask grading windows and soft vignettes sculpting key-to-fill focus
- Inverted-matte secondary grading dimming backgrounds while holding subjects
- Global darkening vs. protected light sources (all is dimmed, so flashes and lamps look weak, vs. they are masked and stay the brightest)
- Hue-vs-hue, hue-vs-saturation, hue-vs-luminance, and luma-vs-sat curves
- Targeted skin-tone isolation and midtone detail refinement without smear
- Depth-map and object-matte secondary relighting for spatial separation
- Keyframe-animated exposure rides across interior-to-exterior camera pans

## Image Finishing

- Film-print emulation (photochemical density, toe/shoulder roll-off, halation)
- Film intermediate / film-out and scan back (the finished digital picture is recorded on real film and scanned again for a film-like look; every shot picks up the same real grain)
- Gate weave, film grain, and highlight bloom (the picture drifts slightly as film shifts in camera or projector, grain shows, and bright areas glow; add each subtly; crop bare edges)
- Shared finishing pass (one grade and grain over all parts makes mixed sources feel like one picture; even out their own grain and blur first, or it doubles)
- Temporal and spatial noise reduction staged before high-contrast grades
- Deflicker (evens out brightness that jumps between frames, from lamps, time-lapse, or frames processed one by one; too much smears fine detail)

## Color Scopes

- Luma waveform monitor auditing exposure spread, blacks, and roll-off
- RGB parade scope diagnosing per-channel black and white color casts
- Vectorscope hue/saturation target and flesh-tone I-line skin reference
- CIE chromaticity scope and RGB histogram auditing gamut boundaries
- IRE false-color overlays verifying middle-gray, skin, and specular stops

## Master Delivery

- HDR-to-SDR trim passes mapping high-nit masters to 100-nit Rec. 709
- Gamut-compression soft-clipping taming out-of-gamut LED and neon spikes
- Broadcast legal-level and gamut checks (10-bit 64–940 video compliance)
- Blanking, dead-pixel, and flash-pattern QC prior to master delivery
