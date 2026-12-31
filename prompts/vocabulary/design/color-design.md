# Color Design

## Chromatic Foundations

- Hue, chroma, and lightness
- Tinted vs. achromatic neutrals (intentional hue undertone over flat gray)
- Tints, shades, and tones
- Additive vs. subtractive color mixing (colored lights add up toward white vs. paints and inks absorb light, so mixes darken; add for glows, multiply for paint)
- Perceptual color temperature (warm–cool hue polarity)
- Monochromatic, analogous, complementary, split-complementary, and triadic harmony
- 60–30–10 chromatic proportion (neutral, secondary, accent)
- Tonal ramps and lightness ladders
- Chroma restraint (reserving peak chroma for focal actions)
- Gradients and multi-point mesh gradients
- Perceptual interpolation spaces (OKLab/OKLCH gradients avoiding the sRGB gray dead zone)
- Polar hue-path interpolation (shorter, longer, increasing, and decreasing wheel arcs)
- Perceptual color mixing (deriving tints, shades, and translucent blends in OKLab/OKLCH)

## Perceptual Contrast

- Perceptually uniform UI spaces (OKLCH, OKLab; over legacy HSL)
- Hue–luminance parity (equalizing perceived brightness across yellow, cyan, and blue accents)
- Hue-dependent chroma gamut ceilings (peak chroma falls at high lightness for yellow and cyan, at low to middle lightness for blue and red)
- Helmholtz–Kohlrausch effect (high-chroma hues reading brighter than equal-luminance neutrals)
- Luminance contrast ratio (WCAG 2.2 text 4.5:1 / 3:1 large; non-text UI 3:1)
- Polarity-aware perceptual contrast (APCA `Lc` advisory craft alongside normative WCAG 2.2)
- Simultaneous contrast
- Afterimage effects
- Bezold effect
- Chromatic vibration
- Memory color (the color people remember for skin, sky, or grass, often stronger than the real one; they judge a picture by it, so check these first)
- Dark-mode halation (bright-on-pure-black optical irradiation, aggravated by astigmatism)
- Color-vision deficiency (protan, deutan, and tritan anomalies, dichromacy, and achromatopsia)
- Equiluminance / isoluminance (two colors equally light but different in hue; their border looks weak, and movement looks slower)

## Semantic Palettes

- Primary and accent roles
- Neutral surface, border, and ink scale roles
- Surface and container roles
- On-surface foreground roles
- Semantic foreground–background pairing contracts (verified ink-on-surface pairs)
- Automatic contrast-paired ink selection (choosing highest-contrast foreground against dynamic backgrounds)
- Relative channel derivation (computing hover, subtle-surface, and border steps from base L/C/H channels)
- Dynamic color (the palette is made from the user's wallpaper or color choice; decide which brand and status colors must not follow)
- Color harmonization (a fixed color shifts its hue slightly toward the theme color, so it fits but stays recognizable)
- Interactive state ramps (rest, hover, active, selected, visited, and focus-ring tokens)
- Border contrast tiers (structural hairline vs. 3:1 interactive control boundaries)
- Feedback and status semantics (success, warning, danger, info)
- Overlays and contrast scrims
- Status hue redundancy (pairing feedback color with icon, label, or shape)

## Adaptive Polarity

- Light, dark, and system polarity
- Polarity-paired token resolution (declarative light/dark value switching tied to active scheme)
- Dark-mode parity (crafted, not merely inverted)
- Dark-mode chroma desaturation
- Lighter-surface elevation tinting in dark mode (over heavy shadows)
- Translucent state-layer overlays (hover, focus, pressed)
- Native control polarity parity
- Increased-contrast palette tier (author-boosted text, border, and focus contrast for high-contrast preference)
- Forced-colors system-color resilience (preserving transparent borders and current-color icons under OS palette override)
- Progressive wide-gamut enhancement (sRGB-safe baseline chroma expanded on wide-gamut displays to prevent channel-clipping hue shifts)
