# Image Processing

## Spatial Resampling

- Nyquist-Shannon sampling theorem
- Pre-filtering / aliasing / moire
- Nearest-neighbor / bilinear / bicubic resampling
- Catmull-Rom / Mitchell-Netravali BC-splines
- Lanczos / Kaiser reconstruction kernels
- Elliptical weighted average / EWA
- Linear-light resizing (dark-halo prevention)
- Single-image super-resolution / AI upscaling (a model enlarges a picture by guessing detail it never held; check faces and lettering, and never use the result as proof)
- Separable Gaussian blur / box / Kawase blur
- Unsharp mask (despite its name, it sharpens, by raising contrast along edges; lower the amount or radius if light or dark halos appear)
- Output sharpening (a last sharpening pass for each final size and medium, to offset blur from resizing or ink spread; a print file may look too sharp on screen)
- Sobel / Canny edge detection
- Morphological operations (erode, dilate, open, close)
- Displacement filter / displacement map effect (one picture's color values shift another's pixels, middle gray not at all, for ripples or heat haze; displacement mapping moves a 3D surface)

## Alpha Compositing

- Matte / alpha channel (a gray picture that says how much of each pixel belongs to the subject: white keeps, black removes, gray is partly see-through)
- Premultiplied vs. straight / unassociated alpha (colors saved already dimmed by the pixel's opacity vs. at full strength; reading one as the other leaves dark or colored fringes)
- Matte fringe / halo (a thin outline of old background left in half-see-through edge pixels; recover the subject's own color there)
- Porter-Duff compositing algebra (source-over, destination-out, XOR)
- Blend mode / transfer mode (how a layer mixes with those below; add or screen makes black vanish, multiply or darken makes white vanish, so often no mask is needed)

## Tone Quantization

- Integer vs. floating-point channel precision (8/10/12/16-bit int vs. 16/32-bit float)
- Tonal banding
- Error-diffusion dithering (Floyd-Steinberg, Atkinson)
- Ordered Bayer dithering
- Blue noise / interleaved gradient noise
- Palette quantization (median cut, Wu, k-means, octree)
- Levels vs. curves (sets the black, middle, and white points vs. bends the input-to-output line to change any range of tones; both also reshape masks)
- Histogram equalization / CLAHE

## Image Codecs

- Lossless vs. lossy vs. near-lossless encoding
- Generation loss (each lossy save, resize, or analog copy loses more detail, a plain file copy none; so work from the original, not the last output)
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
- Image tracing / raster-to-vector conversion (turns pixels into scalable paths; suits line drawings and flat art, not photos; a pixel picture merely placed in an SVG is still pixels)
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
- Image stitching (overlapping pictures are aligned and blended into one; near or moving things double at the seam, so keep the main subject in one picture)
- Edge-preserving filters (bilateral, non-local means, BM3D)
- High-frequency detail vs. low-frequency tone (pores, grain, and edges vs. broad shading and color; a high-pass filter keeps only the first, and frequency separation edits each alone)
- Ill-posed problem (many answers fit the data, or a tiny error sways the result; a photo can't tell small and near from big and far; add data or an assumption)
- Inverse rendering (estimates surface color, shape, and light from pictures, to change each alone; intrinsic image decomposition splits only color from shading)
- Optical flow (dense motion-vector estimation across frames)
- Depth from stereo / stereo triangulation (a point's shift between two views a known distance apart gives its depth; plain, repeating, shiny, or half-hidden areas go wrong)
- Region of interest / ROI (the marked part of a picture that is measured, compared, or processed, while the rest is left out)
- Object detection vs. semantic vs. instance segmentation (a box around each thing vs. a kind, such as hair, for every pixel vs. each thing's exact pixels, a mask to cut it out)
- Image matting vs. segmentation (each edge pixel gets a degree of transparency and the subject's own color, so hair and blur survive, vs. simply in or out)
- Closed-set vs. open-vocabulary detection (finds only the kinds of thing it was trained on, so check its list first, vs. looks for what a text prompt names, without retraining)
- Deconvolution sharpening
- Optical correction (barrel / pincushion, vignetting, lateral CA)
- Digital restoration (damage and faded color are repaired so that a work looks as it first did; software can mistake real detail for damage, so check it)
- Perceptual quality metrics (PSNR, SSIM, MS-SSIM, DSSIM, Butteraugli, FLIP)
