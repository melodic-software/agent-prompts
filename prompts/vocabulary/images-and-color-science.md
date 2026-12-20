# Images, Color Science, and Media Processing Vocabulary

Read when building, optimizing, or auditing image pipelines, color management, HDR or wide-gamut output, raster or vector processing, image or video codecs, thumbnails, compositing, or computational photography.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Colorimetry, Color Spaces, and Color Management](#colorimetry-color-spaces-and-color-management)
- [Raster Sampling, Filtering, Compositing, and Quantization](#raster-sampling-filtering-compositing-and-quantization)
- [Image Codecs, HDR Interchange, Delivery, and Metadata](#image-codecs-hdr-interchange-delivery-and-metadata)
- [Video and Streaming Media Basics](#video-and-streaming-media-basics)
- [Vector Rendering, Glyph Rasterization, and Computational Photography](#vector-rendering-glyph-rasterization-and-computational-photography)

## Colorimetry, Color Spaces, and Color Management

- **Colorimetry and perceptual spaces:** Trichromacy and CIE 1931 XYZ, chromaticity diagram and spectral locus, perceptually uniform spaces (CIELAB, CIELUV, Oklab / Oklch, JzAzBz, ICtCp), color difference (Delta E / CIEDE2000).
- **Gamuts and encoding:** Working and display gamuts (sRGB, DCI-P3 / Display P3, Rec. 709, Rec. 2020, wide-gamut print RGB, ACES2065-1 AP0 / ACEScg AP1), scene-referred vs. display-referred pipelines, linear light vs. gamma-encoded values.
- **Transfer functions and HDR:** OETF, EOTF, and OOTF transfer curves, piecewise sRGB vs. power-law gamma, HDR PQ (SMPTE ST 2084) absolute luminance, HLG (ARIB STD-B67 / ITU-R BT.2100) scene-referred broadcast compatibility.
- **Color management and view transforms:** White points and chromatic adaptation (D50, D65, D60, Bradford transform), ICC v4 profiles and Profile Connection Space (PCS), rendering intents (perceptual, relative / absolute colorimetric, saturation), gamut mapping and hue-preserving compression, tone mapping / view transforms (ACES 2.0, AgX, Filmic, PBR Neutral), 1D / 3D LUTs and tetrahedral interpolation.

## Raster Sampling, Filtering, Compositing, and Quantization

- **Sampling and resampling:** Nyquist-Shannon sampling theorem, pre-filtering, aliasing and moire, reconstruction kernels (nearest-neighbor, bilinear, bicubic, Catmull-Rom, Mitchell-Netravali BC-splines, Lanczos, Kaiser, elliptical weighted average / EWA), resizing in linear light vs. gamma-encoded space to avoid dark halos.
- **Alpha and compositing:** Premultiplied vs. straight (unassociated) alpha, Porter-Duff compositing algebra (source-over, destination-out, XOR, etc.), blend modes and isolated compositing groups, matte / alpha-fringe prevention.
- **Bit depth, dithering, and filtering:** Integer (8 / 10 / 12 / 16-bit) vs. floating-point (16 / 32-bit) precision, tonal banding, error-diffusion dithering (Floyd-Steinberg, Atkinson), ordered (Bayer) dithering, blue noise and interleaved gradient noise, palette quantization (median cut, Wu, k-means, octree), spatial kernels (separable Gaussian blur, box / Kawase blur, unsharp mask, Sobel / Canny edges, morphological erode / dilate).

## Image Codecs, HDR Interchange, Delivery, and Metadata

- **Coding fundamentals:** Lossless vs. lossy vs. near-lossless encoding, YCbCr and chroma subsampling (4:4:4, 4:2:2, 4:2:0 — chroma siting and color bleed on sharp UI / text), transform coding (DCT, wavelet, intra-prediction), progressive and interlaced decoding, generational re-encoding loss.
- **Formats and HDR interchange:** Modern delivery formats (AVIF, WebP, JPEG XL, HEIF, PNG, JPEG, SVG), high-bit-depth linear interchange (OpenEXR, TIFF), ISO 21496-1 HDR gain maps (SDR base rendition + dynamic headroom scaling).
- **Metadata, privacy, and delivery:** EXIF orientation normalization, EXIF / GPS privacy stripping, XMP and IPTC metadata, C2PA content provenance credentials, responsive source selection and DPR scaling, art direction, low-quality image placeholders (LQIP / BlurHash / ThumbHash), async image decoding.

## Video and Streaming Media Basics

- **Encoding and streaming:** Containers vs. codecs, chroma subsampling and color-matrix signaling, GOP structure and keyframes (I / P / B frames, seekability), rate control (CRF vs. VBR vs. CBR), adaptive bitrate streaming (ABR / segmented ladders), audio-video (A/V) synchronization and presentation timestamps, hardware vs. software decode / encode.

## Vector Rendering, Glyph Rasterization, and Computational Photography

- **Vector and typography rendering:** Quadratic and cubic Bezier curves, NURBS, winding rules (non-zero vs. even-odd), stroke joins and caps, flattening tolerance, boolean path operations, analytic anti-aliasing, distance-field rendering (SDF, MSDF, MTSDF for sharp corners), font hinting, grayscale vs. subpixel LCD anti-aliasing, gamma-corrected glyph coverage, glyph atlases.
- **Computational photography and sensor pipeline:** RAW linear capture, color filter array demosaicing (Bayer / non-Bayer color filter arrays), black-level and dead-pixel correction, white balance and illuminant estimation, exposure bracketing and HDR fusion, burst alignment and multi-frame denoising, edge-preserving filters (bilateral, non-local means, BM3D), deconvolution sharpening, optical correction (barrel / pincushion distortion, vignetting, lateral chromatic aberration).
- **Perceptual quality and diffing:** PSNR, SSIM / MS-SSIM, DSSIM, Butteraugli, VMAF, FLIP.
