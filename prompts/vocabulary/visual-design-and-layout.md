# Visual Design and Layout Vocabulary

Read when styling interfaces, refining visual hierarchy, typography, color and contrast, dark mode, spacing, responsive or adaptive layouts, or data visualizations.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Visual Hierarchy and Gestalt Perception](#visual-hierarchy-and-gestalt-perception)
- [Spatial Rhythm and Optical Craft](#spatial-rhythm-and-optical-craft)
- [Typography Craft](#typography-craft)
- [Color, Contrast, and Iconography](#color-contrast-and-iconography)
- [Responsive and Adaptive Layout](#responsive-and-adaptive-layout)
- [Data Visualization and Information Design](#data-visualization-and-information-design)

## Visual Hierarchy and Gestalt Perception

- **Focal structure and weight:** Visual hierarchy, primary focal point and visual entry point, figure-ground separation, visual weight, signal-to-noise ratio (SNR), establishing hierarchy through weight, tone, and de-emphasis of secondary elements rather than size inflation alone.
- **Gestalt grouping and scanning:** Gestalt principles (proximity, similarity, closure, continuity / good continuation, common fate, common region, uniform connectedness, Prägnanz / law of simplicity), reading and scanning patterns (F-pattern, Z-pattern, layer-cake pattern, spotted scanning).

## Spatial Rhythm and Optical Craft

- **Spacing and cadence:** Macro vs. micro whitespace (negative space), inner-vs-outer proximity rule (internal container padding tighter than inter-group gaps), modular 4pt/8pt spatial scale, baseline grid, vertical rhythm and spatial cadence, symmetrical / asymmetrical / radial balance.
- **Optical geometry and depth:** Optical vs. mathematical alignment (nudging asymmetric shapes such as play triangles or arrows, circular-vs-square visual overshoot), concentric corner radii, continuous-curvature corners (squircles), hairline borders vs. shadows, surface elevation and depth layering, lighter-surface elevation tinting in dark mode instead of heavy drop shadows.

## Typography Craft

- **Scale and proportion:** Typographic hierarchy, modular and fluid/intrinsic type scales, measure (45–75 character body line length), leading (tighter line height on display headings, looser on body copy), tracking and kerning, optical sizing (display vs. text cuts), cap-height and baseline vertical trim (eliminating half-leading offset drift).
- **Legibility and resilience:** Legibility (generous x-height, open counters, distinct `I`/`l`/`1` and `0`/`O`) vs. readability, tabular vs. proportional numerals for aligned figures and tables, lining vs. oldstyle figures, hanging punctuation, font-fallback metric matching (preventing flash-of-unstyled/invisible-text layout shift), orphans, widows, hyphenation, truncation/wrapping/overflow resilience, legibility at viewing distance.

## Color, Contrast, and Iconography

- **Color systems and perception:** Color harmony, 60-30-10 proportional distribution, semantic color roles (primary/accent, warm or cool tinted neutrals rather than flat grays, surface, feedback/status), perceptual color spaces (OKLCH / OKLab lightness uniformity), polarity-aware perceptual contrast (APCA alongside luminance contrast ratios), avoiding simultaneous contrast, chromatic vibration, and pure-black astigmatism halation.
- **Polarity and iconography:** Light, dark, and system polarity, native control color-scheme parity, translucent state-layer overlays for hover/pressed tinting, icon optical sizing, grid alignment, and stroke-weight consistency across icon families.

## Responsive and Adaptive Layout

- **Structural layout mechanics:** Column, modular, manuscript, and hierarchical grids; subgrid cross-card baseline alignment; fluid and intrinsic sizing; container-aware responsiveness; aspect-ratio reservation and zero cumulative layout shift (CLS); sticky vs. fixed positioning; stacking contexts and z-index scales; scroll containment and overscroll chaining; safe areas and viewport insets.
- **Density and multi-surface patterns:** Responsive breakpoints, mobile-first vs. desktop-dense ergonomics, compact vs. comfortable density modes, master-detail and split-pane layouts, dense data-table ergonomics (right-aligned numerics, sticky headers and lead columns, hairline dividers, horizontal-overflow containment).

## Data Visualization and Information Design

- **Perceptual encoding:** Preattentive attributes (position, length, angle, area, color hue/luminance, shape), perceptual channel ranking (aligned position and length over area, volume, or color saturation for quantitative accuracy), data-ink ratio and chartjunk elimination, direct labeling over distant legends, small multiples for high-dimensional comparison.
- **Chart integrity and palettes:** Task-matched chart selection (line for continuous trends, bar for categorical magnitude, scatter for correlation, distribution plots for spread), zero-baseline honesty on bar and area charts, explicit uncertainty and error-bar/confidence-interval encoding, color-blind-safe sequential, diverging, and categorical palettes paired with redundant pattern or shape cues.
