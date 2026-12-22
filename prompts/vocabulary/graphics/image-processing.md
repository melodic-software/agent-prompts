# Image Processing

## Sampling, Resampling, and Spatial Filtering

- Nyquist-Shannon sampling theorem
- Pre-filtering / aliasing / moire
- Nearest-neighbor / bilinear / bicubic resampling
- Catmull-Rom / Mitchell-Netravali BC-splines
- Lanczos / Kaiser reconstruction kernels
- Elliptical weighted average (EWA)
- Linear-light resizing (dark-halo prevention)
- Separable Gaussian blur / box / Kawase blur
- Unsharp mask
- Sobel / Canny edge detection
- Morphological operations (erode, dilate, open, close)

## Alpha Compositing, Bit Depth, and Quantization

- Premultiplied vs. straight (unassociated) alpha
- Matte / alpha-fringe prevention
- Porter-Duff compositing algebra (source-over, destination-out, XOR)
- Blend modes / isolated compositing groups
- Integer (8 / 10 / 12 / 16-bit) vs. float (16 / 32-bit) precision
- Tonal banding
- Error-diffusion dithering (Floyd-Steinberg, Atkinson)
- Ordered (Bayer) dithering
- Blue noise / interleaved gradient noise
- Palette quantization (median cut, Wu, k-means, octree)
- Histogram equalization / CLAHE

## Image Codecs, Interchange, and Delivery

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
- Low-quality placeholders (LQIP / BlurHash / ThumbHash) / async decode

## Vector Rendering and Glyph Rasterization

- Quadratic and cubic Bezier curves / NURBS
- Winding rules (non-zero vs. even-odd)
- Stroke joins and caps
- Flattening tolerance
- Boolean path operations
- Analytic anti-aliasing
- Distance-field rendering (SDF, MSDF, MTSDF)
- Font hinting
- Grayscale vs. subpixel LCD anti-aliasing
- Gamma-corrected glyph coverage / glyph atlases

## Computational Photography and Perceptual Quality

- RAW linear capture
- Color filter array (CFA) demosaicing (Bayer / non-Bayer)
- Black-level and dead-pixel correction
- White balance / illuminant estimation
- Exposure bracketing / HDR fusion
- Burst alignment / multi-frame denoising
- Edge-preserving filters (bilateral, non-local means, BM3D)
- Frequency separation (low-frequency tone vs. high-frequency texture editing)
- Optical flow (dense motion-vector estimation across frames)
- Deconvolution sharpening
- Optical correction (barrel / pincushion, vignetting, lateral CA)
- Perceptual quality metrics (PSNR, SSIM, MS-SSIM, DSSIM, Butteraugli, FLIP)
