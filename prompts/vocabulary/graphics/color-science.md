# Color Science

## Colorimetry and Perceptual Spaces

- Trichromacy
- CIE 1931 XYZ
- Standard observer (2-degree / 10-degree)
- Chromaticity diagram (xy / u'v') and spectral locus
- CIELAB / CIELUV
- OKLab / OKLCH
- JzAzBz / ICtCp
- Color difference metrics (Delta E / CIEDE2000)
- Spectral power distribution (SPD)
- Metamerism
- Color appearance models (CIECAM02 / CAM16)

## Gamuts and Pipeline Encoding

- sRGB
- DCI-P3 / Display P3
- Rec. 709 / Rec. 2020
- Wide-gamut print RGB
- ACES2065-1 (AP0) / ACEScg (AP1)
- Scene-referred vs. display-referred pipelines
- Linear light vs. gamma-encoded values
- Luminance (Y) vs. luma (Y')
- Achromatic vs. chromatic contrast
- Bit-depth encoding precision
- Black level (how dark a display can get; a black in the file looks no darker than that)

## Transfer Functions and HDR Standards

- OETF (opto-electronic transfer function)
- EOTF (electro-optical transfer function)
- OOTF (opto-optical transfer function)
- Piecewise sRGB vs. power-law gamma
- HDR PQ (SMPTE ST 2084) absolute luminance
- Mastering display metadata (SMPTE ST 2086)
- Content light level metadata (MaxCLL / MaxFALL)
- HLG (ARIB STD-B67 / ITU-R BT.2100)
- Diffuse white / HDR headroom
- Reference white calibration
- Display-referred peak luminance

## Color Management and View Transforms

- White points (D50, D65, D60)
- Chromatic adaptation (Bradford transform, CAT02)
- ICC v4 profiles / Profile Connection Space (PCS)
- OpenColorIO (OCIO) pipeline configs and role-based transforms
- Display calibration and Delta-E verification probes
- CICP / NCLX signaling
- Rendering intents (perceptual, colorimetric, saturation)
- Gamut mapping
- Hue-preserving compression / chromaticity-preserving desaturation
- Tone mapping / view transforms (ACES 2.0, AgX, Filmic, PBR Neutral)
- 1D / 3D LUTs
- Shaper LUTs
- Tetrahedral vs. trilinear LUT interpolation
