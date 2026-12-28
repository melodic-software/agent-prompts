# Image Processing

## Spatial Resampling

- Nyquist-Shannon sampling theorem
- Pre-filtering / aliasing / moire
- Nearest-neighbor / bilinear / bicubic resampling
- Catmull-Rom / Mitchell-Netravali BC-splines
- Lanczos / Kaiser reconstruction kernels
- Elliptical weighted average / EWA
- Linear-light resizing (dark-halo prevention)
- Separable Gaussian blur / box / Kawase blur
- Unsharp mask
- Sobel / Canny edge detection
- Morphological operations (erode, dilate, open, close)

## Alpha Compositing

- Premultiplied vs. straight unassociated alpha
- Matte / alpha-fringe prevention
- Porter-Duff compositing algebra (source-over, destination-out, XOR)
- Blend modes / isolated compositing groups

## Tone Quantization

- Integer vs. floating-point channel precision (8/10/12/16-bit int vs. 16/32-bit float)
- Tonal banding
- Error-diffusion dithering (Floyd-Steinberg, Atkinson)
- Ordered Bayer dithering
- Blue noise / interleaved gradient noise
- Palette quantization (median cut, Wu, k-means, octree)
- Histogram equalization / CLAHE

## Image Codecs

- Lossless vs. lossy vs. near-lossless encoding
- Generational re-encoding loss
- YCbCr / chroma subsampling (4:4:4, 4:2:2, 4:2:0)
- Chroma siting / color bleed on sharp text
- Transform coding (DCT, wavelet, intra-prediction)
- Progressive vs. interlaced decoding
- Delivery formats (AVIF, WebP, JPEG XL, HEIF, PNG, JPEG, SVG)
- High-bit-depth linear interchange (OpenEXR, TIFF)
- ISO 21496-1 HDR gain maps
- EXIF orientation normalization / GPS privacy stripping
- XMP / IPTC metadata / C2PA content provenance credentials
- Responsive source selection / DPR scaling / art direction
- Async decode and low-quality image placeholders (LQIP / BlurHash / ThumbHash)

## Vector Path Rasterization

- Quadratic and cubic Bezier curves / NURBS
- Winding rules (non-zero vs. even-odd)
- Stroke joins and caps
- Flattening tolerance
- Boolean path operations
- Analytic anti-aliasing
- Distance-field rendering (SDF, MSDF, MTSDF)

## Glyph Rasterization

- Font hinting
- Grayscale vs. subpixel LCD anti-aliasing
- Gamma-corrected glyph coverage / glyph atlases

## Computational Imaging

- RAW linear capture
- Color filter array / CFA demosaicing (Bayer / non-Bayer)
- Black-level and dead-pixel correction
- White balance / illuminant estimation
- Exposure bracketing / HDR fusion
- Burst alignment / multi-frame denoising
- Edge-preserving filters (bilateral, non-local means, BM3D)
- Frequency separation (low-frequency tone vs. high-frequency texture editing)
- Optical flow (dense motion-vector estimation across frames)
- Region of interest / ROI (the marked part of a picture that is measured, compared, or processed, while the rest is left out)
- Object detection vs. instance segmentation (a box around each thing found in a picture vs. its exact pixels, which can serve as a mask to cut it out)
- Deconvolution sharpening
- Optical correction (barrel / pincushion, vignetting, lateral CA)
- Perceptual quality metrics (PSNR, SSIM, MS-SSIM, DSSIM, Butteraugli, FLIP)
