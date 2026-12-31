# Iconography

## Icon Kinds

- Interface icon vs. app icon (a simple sign for an action or object inside the product vs. a richer picture that stands for the whole product)
- Pictogram vs. icon (a larger, more detailed picture of an idea, about 48px and up, vs. a small sign for a control or status)
- Emoji vs. icon (a text character that each system draws in its own style and colors vs. a sign drawn for the product that follows its theme)
- Resemblance vs. reference vs. arbitrary icon (shows the thing itself vs. something related to it vs. a shape people must learn; label the last)

## Optical Grids

- Keyline grid normalization (square, circle, portrait, and landscape bounding shapes equalizing perceived area)
- Live area vs. trim padding (consistent optical breathing room inside canonical canvas bounds)
- Optical overshoot compensation for curved, circular, triangular, and diagonal glyph silhouettes
- Pixel-grid alignment and half-pixel stroke snapping (`0.5px` 1× DPR odd-width center-stroke snapping)
- Optical size variants (16px micro, 20px compact, 24px standard, and 48px display detail tiers)
- Font-metric relative icon sizing (`1em`, `1cap`, `1ex` units scaling inline icons with user font-size zoom)
- Micro-size detail pruning and interior counter-space opening (preventing counter collapse and anti-aliasing blur at 16px)
- Optical weight balancing across dense multi-stroke glyphs vs. sparse minimal shapes
- Optical center nudging for asymmetric directional centroids (play triangles, arrows, chevrons)
- Baseline and cap-height vertical alignment for inline icon-to-text pairing
- Orthogonal and 45-degree primary vector angles minimizing shallow-slope aliasing artifacts

## Stroke Grammar

- Unified stroke-weight tokens scaled coherently across family sizes and density modes
- Non-scaling stroke vector effect (`vector-effect="non-scaling-stroke"` preserving stroke width across viewBox scales vs. dedicated optical-size assets)
- End-cap terminal grammar (butt, round, and square cap consistency encoding brand voice)
- Corner join and miter-limit discipline (miter, round, and bevel vertex treatment)
- Concentric interior-vs.-exterior corner radii across nested and framed icon primitives
- Filled vs. outlined active-state pairing (matched optical mass across selected and resting states)
- Multi-tone and duotone layering conventions (primary foreground stroke paired with translucent secondary fill)
- Internal glyph negative-space knockouts (cutout clearance around crossing strokes and diagonal disable slashes)
- Enclosed icon (a circle or square around the sign, which can make it easier to read at small sizes)
- Icon modifier (a small added sign, such as a plus or slash, that changes the meaning; a badge instead reports news or a count)
- External status-badge attachment anchors (consistent quadrant, scale, and cutout clearance for dots and counters)
- Metaphor recognizability and cross-cultural visual literacy (avoiding region-specific visual puns)
- Icon-plus-label pairing for novel, destructive, or ambiguous actions (icon-only reserved for universal idioms)

## Vector Asset Engineering

- Normalized canonical `viewBox` coordinate grids shared across every icon in a family
- Centered-stroke SVG normalization (converting editor inside/outside strokes to centered paths or expanded outlines)
- Vector boolean path flattening (union, subtract, intersect, and exclude into minimal clean geometry)
- Winding-rule discipline (`nonzero` opposite-winding contours for outline-font and native-renderer portability over `evenodd`)
- Live-stroke delivery vs. expanded-outline baking tradeoffs (dynamic weight theming vs. pixel-locked rendering)
- Anchor-point minimization and extrema-placed Bézier handles for clean curve interpolation
- Morph-compatible path topology (matched subpath count, anchor count, and winding direction for vector state transitions)
- Zero residual transform matrices (baked translations, rotations, and scale flips directly in path coordinates)
- `currentColor` stroke and fill inheritance with CSS custom-property hooks for multi-tone theming
- SVG `<symbol>` sprite sheets with `<use>` encapsulation vs. tree-shakeable inline vector bundling (`<use>` carries same-origin/Shadow DOM styling limits)
- CSS `mask-image` monochrome icon delivery (minimal DOM and Shadow DOM safety; requires system-color fill for forced-colors survival)
- Variable symbol font axes (registered OpenType `wght`/`opsz` and custom grade/fill axes vs. static icon-font rendering and FOUT liabilities)
- Automated SVG build optimization (coordinate precision quantization, `<defs>`/`id` collision prefixing, stripping editor metadata and hardcoded fills)
- SVG XSS security sanitization (stripping `<script>`, inline `on*` handlers, `<foreignObject>`, and `javascript:`/`data:` `href` vectors on untrusted ingestion)
- Adaptive SVG favicons and maskable app icons (embedded `prefers-color-scheme` SVG favicon and Web App Manifest `purpose: "maskable"` 80% safe zone with opaque bleed)

## Icon Semantics

- Standalone informative `<svg role="img">` vs. decorative `aria-hidden="true"` inside labeled controls (`aria-label` or `<title>` + `aria-labelledby`)
- Glyph-level directional mirroring flags (flipping directional arrow vectors while locking clock, checkmark, media-play, and physical-handedness glyphs)
- Active-state and informative-glyph non-text contrast conformance (minimum 3:1 against adjacent surfaces per WCAG 1.4.11; inactive controls exempt)
- Forced-colors icon foreground preservation (SVG `currentColor` with CSS system keywords `CanvasText`/`ButtonText`/`LinkText`/`GrayText` and `mask-image` fallback)
- Icon path-morph and draw-on state transitions with instant-swap reduced-motion fallback
- Two-tier icon naming taxonomy (literal canonical glyph IDs in the asset library mapped to semantic-intent alias tokens at the system layer)
