# Pixel Art

## Pixel Geometry and Line Discipline

- Pixel clusters (coherent mass shapes over scattered noise)
- Jaggies (broken slope rhythm along diagonal or curved lines)
- Monotonic curve stepping (gradual run-length progression)
- Doubles / L-corners (redundant corner pixels thickening 1px strokes)
- Orphan pixels (isolated single-pixel noise artifacts)
- Pixel-perfect line and ellipse rasterization (Bresenham symmetry)
- Deliberately placed pixels vs. plain downscaling (steps and clusters chosen by the artist vs. stray dots left when a photo, model, or 3D render is shrunk)
- Mixels avoidance (forbidding mixed or non-uniform texel sizes)
- Pixel-density parity across characters, tiles, and props
- Silhouette readability at tiny canvas resolutions (8x8 to 32x32)
- Pixel-grid rotation artifacts (clean redraw vs. nearest-neighbor skew)
- 2:1 isometric pixel staircases (consistent two-over-one diagonals)
- Sub-tile alignment and integer anchor pivots

## Shading, Outlines, and Dithering Craft

- Hue shifting (cooling shadows toward blue/violet, warming highlights)
- Value ramps and luminance contrast separation
- Cross-ramping (shared midtone bridges across adjacent hues)
- Pillow shading avoidance (centering light around silhouette edges)
- Pixel-art banding avoidance (parallel stair-stepped shading hugging outlines)
- Manual pixel anti-aliasing (bridge-tone placement along stair edges)
- Selective outlining / selout (light-modulated tinted silhouettes)
- Colored internal linework vs. crisp dark exterior contours
- Lineless pixel art (shape separation via value and hue contrast)
- Manual pattern dithering (checkerboard, Bayer ramps) and restraint
- 1-bit pixel art (two colors only; outline, solid areas, and dithering stand in for every gray)
- Texture-suggestive dithering vs. noisy flat-gradient overuse
- Specular hotspot economy (single-pixel glints for material cues)
- Form-defining cluster shading (light-source consistency across sprites)

## Indexed Palettes and Color Hardware Limits

- Indexed color palettes (4 / 16 / 256-color budgets)
- Fixed shared master palettes and hardware-era ramp constraints
- Per-sprite sub-palette slots and transparent index zero
- Runtime palette swapping (faction colors, damage states, biomes)
- Palette cycling (waterfall, lava, and shimmer index rotation)
- Low-bit channel quantization (RGB555 / RGB332 / 6-bit palettes)
- Background-to-foreground value and saturation separation
- Ramp-step lighting (palette-indexed darkening instead of alpha black)
- Warm and cool palette lighting modes (day, dusk, night, underwater)
- Chromatic contrast budgeting under strict color counts
- Transparent-index outline tinting without extra palette entries

## Sub-Pixel Motion and Retro Presentation

- Sub-pixel animation (color-value shifting to imply fractional motion)
- Idle breathing and secondary pixel-cluster micro-shifts
- Integer upscaling (exact 2x / 3x / 4x pixel-aspect preservation)
- Sharp-bilinear texel reconstruction (fractional scaling without blur)
- Overscan crop vs. integer letterbox viewport fitting
- Pixel-snapped world camera vs. smooth sub-pixel camera trade-offs
- Native low-res world canvas with crisp high-resolution UI overlay
- Sprite-angle redraw sheets vs. runtime pixel-rotated sprites
- Scanline and shadow-mask / aperture-grille CRT simulation
- Phosphor bloom, halation, and subtle tube curvature
- Composite horizontal color-bleed and chroma fringe
- Reflective LCD pixel-grid and ghosting-trail presentation
