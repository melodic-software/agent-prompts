# Color Science

## Perceptual Colorimetry

- Trichromacy
- CIE 1931 XYZ
- Standard observer (2-degree / 10-degree)
- Chromaticity diagram and spectral locus (CIE xy / u'v' coordinates)
- CIELAB / CIELUV
- OKLab / OKLCH
- JzAzBz / ICtCp
- Color difference metrics (Delta E / CIEDE2000)
- Spectral power distribution / SPD
- Metamerism
- Color appearance models (CIECAM02 / CAM16)

## Color Space Encoding

- sRGB
- DCI-P3 / Display P3
- Rec. 709 / Rec. 2020
- Wide-gamut print RGB
- ACES2065-1 / ACEScg color spaces (AP0 archival vs. AP1 working gamut)
- Scene-referred vs. display-referred pipelines
- Linear light vs. gamma-encoded values (numbers that double when light doubles, for lighting, blending, and blurring, vs. numbers spaced for the eye, which average too dark)
- Luminance vs. luma (linear Y vs. gamma-encoded Y')
- Achromatic vs. chromatic contrast
- Bit-depth encoding precision
- Clamping vs. keeping values above white (once a step cuts brightness at white, later darkening turns flames gray and blurred lights look dim; float formats keep the range)
- Black level (how dark a display can get; a black in the file looks no darker than that)

## HDR Transfer Functions

- OETF (opto-electronic transfer function)
- EOTF (electro-optical transfer function)
- OOTF (opto-optical transfer function)
- Piecewise sRGB vs. power-law gamma
- HDR PQ absolute luminance (SMPTE ST 2084)
- Mastering display metadata (SMPTE ST 2086)
- Content light level metadata (MaxCLL / MaxFALL)
- HLG (ARIB STD-B67 / ITU-R BT.2100)
- Diffuse white / HDR headroom
- Middle gray (the midtone, about 18 percent reflectance, that light meters and auto exposure aim for; film a gray card in each setup to match shots)
- Reference white calibration
- Display-referred peak luminance

## Color Management

- Color management (each source is converted to one working space, then to each screen or printer; without it, a picture can look different on each)
- White points (D50, D65, D60)
- Chromatic adaptation (Bradford transform, CAT02)
- ICC v4 profiles / Profile Connection Space / PCS
- Assign profile vs. convert to profile (relabels the same numbers, so the look changes, vs. rewrites the numbers to keep the look; assign only to fix a missing or wrong label)
- OpenColorIO / OCIO pipeline configs and role-based transforms
- Display calibration and Delta-E verification probes
- Test pattern (an artificial picture of known colors, fine lines, and smooth ramps, checked after every step to find the one that damages it)
- CICP / NCLX signaling
- Rendering intents (perceptual, colorimetric, saturation)
- Gamut mapping
- Hue-preserving compression / chromaticity-preserving desaturation
- View transforms (convert scene-referred to display-referred color: ACES 2.0, AgX, Filmic, PBR Neutral)
- Highlight roll-off (how gradually bright tones fade to white, set by the tone curve's upper bend, the shoulder; an abrupt cut leaves flat, hard-edged patches)
- 1D / 3D LUTs
- Shaper LUTs
- Tetrahedral vs. trilinear LUT interpolation
