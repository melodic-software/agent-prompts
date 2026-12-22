# Iconography

## Optical Grids and Sizing Craft

- Keyline grid normalization (square, circle, portrait, and landscape bounding shapes equalizing perceived area)
- Live area vs. trim padding (consistent optical breathing room inside canonical canvas bounds)
- Optical overshoot compensation for curved, circular, triangular, and diagonal glyph silhouettes
- Pixel-grid alignment and half-pixel (`0.5px`) stroke snapping for crisp odd-width rendering
- Optical size variants (16px micro, 20px compact, 24px standard, and 48px display detail tiers)
- Micro-size detail pruning and interior counter-space opening to prevent ink-trap muddying at 16px
- Optical weight balancing across dense multi-stroke glyphs vs. sparse minimal shapes
- Optical center nudging for asymmetric directional centroids (play triangles, arrows, chevrons)
- Baseline and cap-height vertical alignment for inline icon-to-text pairing
- Orthogonal and 45-degree primary vector angles minimizing shallow-slope aliasing artifacts

## Stroke Grammar and Visual Families

- Unified stroke-weight tokens scaled coherently across family sizes and density modes
- End-cap terminal grammar (butt, round, and square cap consistency encoding brand voice)
- Corner join and miter-limit discipline (miter, round, and bevel vertex treatment)
- Concentric interior-vs.-exterior corner radii across nested and framed icon primitives
- Filled vs. outlined active-state pairing (matched optical mass across selected and resting states)
- Multi-tone and duotone layering conventions (primary foreground stroke paired with translucent secondary fill)
- Negative-space cutout gaps around overlapping badges, diagonal disable slashes, and layered elements
- Metaphor recognizability and cross-cultural visual literacy (avoiding region-specific visual puns)
- Icon-plus-label pairing for novel, destructive, or ambiguous actions (icon-only reserved for universal idioms)
- Status-badge attachment anchors (consistent quadrant, scale, and cutout clearance for dots and counters)

## Vector Hygiene and Asset Engineering

- Normalized canonical `viewBox` coordinate grids shared across every icon in a family
- Vector boolean path flattening (union, subtract, intersect, and exclude into minimal clean geometry)
- Winding-rule discipline (`nonzero` vs. `evenodd` fill rules preventing inverted inner cutouts)
- Live-stroke delivery (dynamic weight theming) vs. expanded-outline baking (pixel-locked rendering) tradeoffs
- Anchor-point minimization and extrema-placed Bézier handles for clean curve interpolation
- Zero residual transform matrices (baked translations, rotations, and scale flips directly in path coordinates)
- `currentColor` stroke and fill inheritance with CSS custom-property hooks for multi-tone theming
- SVG `<symbol>` sprite sheets vs. tree-shakeable inline vector component bundling
- Automated SVG sanitization stripping editor metadata, unused definitions, and hardcoded inline fills
- Multi-channel signed distance field (MSDF) icon atlases for resolution-independent GPU scaling

## Semantics, Directionality, and Accessibility

- Semantic standalone icons (explicit accessible name via label or visually hidden text) vs. decorative exclusion (`aria-hidden="true"`)
- Glyph-level directional mirroring flags (flipping directional arrow vectors while locking clock, checkmark, media-play, and physical-handedness glyphs)
- Non-text UI contrast conformance (minimum 3:1 contrast against adjacent surfaces across every interactive state)
- Forced-colors and high-contrast-mode foreground token preservation (`CanvasText` / `LinkText` inheritance)
- Interactive hit-target expansion (24×24 minimum / 44×44 touch targets decoupled from compact glyph bounds)
- Keyboard-focus and hover tooltip disclosure for icon-only toolbar controls
- Reduced-motion snap fallbacks for morphing and animated state-transition icons
- Semantic-intent naming taxonomy (naming icons by function over literal shape for safe metaphor updates)
