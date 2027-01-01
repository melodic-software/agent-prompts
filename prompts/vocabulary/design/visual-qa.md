# Visual QA

## Deterministic Visual Regression

- Design-spec overlay comparison (onion-skinning rendered UI against approved mockups)
- Deterministic capture (container-pinned rasterizer, awaited font/media decode, paused motion, hidden carets, frozen clocks, seeded data)
- Component-isolated vs. full-page snapshot scoping (variant matrices vs. page-level layout interaction)
- Cross-engine rendering baselines (isolated per browser engine and OS font rasterizer)
- Dynamic-content masking in visual diffs (stabilizing timestamps, live counters, avatars, and charts)
- Pixel-level vs. perceptual diff (YIQ/CIEDE2000 pixel diff vs. SSIM, DSSIM, FLIP perceptual diff)
- Anti-aliasing edge exclusion vs. localized diff tolerance (avoiding global thresholds that mask small regressions)
- Layout-shift filmstrip and load-sequence capture (FOUT/FOIT swap, skeleton-to-content stability, CLS frame deltas)
- Hybrid geometric-plus-pixel assertions (computed bounding-box, overlap, and contrast checks paired with visual diffs)
- Baseline approval workflow and visual drift triage
- Snapshot scope boundary: looks, not behavior (deterministic web visual snapshots verify frozen layout and surface appearance only, not interactive runtime behavior or live backend health)

## Cross-Matrix Surface Coverage

- Viewport breakpoint sweep
- Container-width responsive sweep (constrained sidebar, drawer, and split-pane slots beyond viewport breakpoints)
- Device pixel ratio / DPR verification
- Color-scheme and contrast matrix (light, dark, `prefers-contrast`, `forced-colors`)
- Density-mode matrix
- RTL mirrored-layout sweep
- 200% text resize and 400% zoom reflow sweep
- WCAG text-spacing override sweep (1.5× line height, 2× paragraph, 0.12em letter, 0.16em word spacing)
- Reduced-motion state capture
- Reduced-transparency and wide-gamut / HDR surface sweep (backdrop legibility and sRGB fallback parity)
- Scroll-state and overlay capture (scrolled sticky headers, top-layer dialogs, popovers, hover/focus tooltips)
- Print stylesheet and paginated-media sweep (page-break avoidance, color adjustment, navigation-shell suppression)

## Extreme-Data Stress Fixtures

- Boundary-cardinality visual fixtures (zero, single, and maximum-density populations)
- Ultra-long unbroken strings
- Pseudolocalized, CJK, tall-diacritic, and mixed-direction bidi stress copy (30–50% longer; two to three times as long for labels of 10 characters or fewer)
- Missing, broken, and slow-loading media
- Extreme numeric magnitudes
- Failure-state snapshot coverage (inline error, offline banner, degraded fallback)

## Visual Craft Audits

- Tell / giveaway (a small detail that exposes a fake, such as a strap melting into a shirt; search the background too, not only the subject)
- Webbing in a cut-out (the mask closes small gaps between fingers, hair strands, or chair legs, so old background stays there; check that each gap is open)
- Archviz look (evenly clean, sharp, and empty, like an architect's presentation render; add wear, clutter, people, and uneven light so it seems lived in)
- Countable-detail check (count a fixed feature, such as seams, buttons, or fingers, in each picture; a count that differs with nothing hidden is a fault)
- Shadow consistency (draw lines from shadows through the parts casting them; under one sun or lamp they meet at one point or run parallel; eyes often miss errors)
- Specular highlight consistency (a highlight mirrors its lamp, so place, shape, and color hint at the light; if two objects disagree, one may be pasted in)
- Reflection consistency (each mirror, window, or wet floor must show an added or replaced thing from its own flipped view; list every shiny surface and check it)
- Image forensics / tamper check (grain, compression blocks, light, or perspective that disagree within a picture hint at an edit; try it on your composites)
- Scale check against a known object (from a thing of known size equally far away, work out how tall people and doors are; absurd answers expose a fake or error)
- Vanishing-point check (extend edges that are parallel in reality; each set must meet in one point or stay parallel; generated pictures often fail)
- Visual-diff inspection modes (curtain swipe, onion-skin overlay, alternating blink/flicker, difference heatmap)
- Pixel snapping and sub-pixel alignment audit
- Border and concentric-radius consistency audit
- Text clipping, truncation, and overlap sweep
- Horizontal-overflow and unintended-scrollbar sweep (zero unexpected x-axis scroll at 320px reflow)
- Focus-ring visibility and non-obscuration sweep (WCAG 2.4.11 AA focus not obscured, 2.4.13 AAA area of ≥2px perimeter and ≥3:1 change between states)
- Color-vision deficiency / CVD simulation audit (protanopia, deuteranopia, tritanopia, grayscale discriminability)
- Favicon, maskable app-icon, and link-unfurl preview verification (light/dark tabs, Open Graph `og:*` crop safe zones)
- Pre-merge visual sign-off gate (visual-diff review paired with token-parity check)
