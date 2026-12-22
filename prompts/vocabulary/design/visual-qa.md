# Visual QA

## Deterministic Visual Regression

- Reference matching against approved targets
- Deterministic capture (paused motion, pinned fonts, frozen clocks, seeded)
- Dynamic-content masking in visual diffs (stabilizing timestamps, live counters, avatars, and charts)
- Pixel-level diff vs. perceptual diff (SSIM, DSSIM, FLIP)
- Anti-aliasing threshold calibration
- Baseline approval workflow and visual drift triage

## Cross-Matrix Surface Coverage

- Viewport breakpoint sweep
- Device pixel ratio (DPR) verification
- Light, dark, and high-contrast / forced-colors polarity matrix
- Density-mode matrix
- RTL mirrored-layout sweep
- 200% text resize and 400% zoom reflow sweep
- Reduced-motion state capture

## Extreme-Data Stress Fixtures

- Empty / zero-data fixture
- Single-item fixture
- Maximum-density fixture
- Ultra-long unbroken strings
- CJK, RTL, and pseudolocalized copy
- Missing, broken, and slow-loading media
- Extreme numeric magnitudes
- Error, offline, and degraded UI states

## Polish and Craft Audits

- Side-by-side A/B visual diffing
- Blind visual review
- Pixel snapping and sub-pixel alignment audit
- Border and concentric-radius consistency audit
- Text clipping, truncation, and overlap sweep
- Focus-ring visibility and non-obscuration sweep
- Favicon and social link-preview card verification
- Dedicated design QA and polish pass
