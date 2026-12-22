# Audio DSP

## Digital Signal Fundamentals

- Sample rate / Nyquist-Shannon aliasing
- Oversampling
- Resampling / sample-rate conversion
- Bit depth
- Fixed-point vs. floating-point audio
- Quantization noise
- TPDF dithering
- Fast Fourier Transform (FFT) / Short-Time Fourier Transform (STFT)
- Window functions / overlap-add
- Phase response / group delay
- Decibel scales (dBFS, dBTP, dBSPL) / DC offset removal

## Filtering, Equalization, and Dynamics

- IIR / biquad filters
- FIR linear-phase filters
- State-variable filters (SVF)
- Zero-delay feedback (ZDF) topology-preserving virtual-analog filters
- Filter stability / coefficient smoothing
- Parametric EQ / shelving filters
- High-pass, low-pass, bandpass, and notch filters
- Compression / expansion
- Brickwall limiting / look-ahead limiting
- Sidechain ducking
- Noise gating
- Multi-band dynamics / transient shaping
- Delay lines / fractional delay interpolation
- Modulation (chorus, flanger, phaser) / waveshaping / soft clipping
- Phase vocoder time-stretching and pitch-shifting
- Partitioned FFT convolution (uniform and non-uniform zero-latency filtering)

## Loudness Standards and Metering

- ITU-R BS.1770 K-weighted loudness metering
- LUFS / LKFS (integrated, short-term, momentary)
- EBU R128 loudness normalization
- Target loudness alignment
- True Peak (dBTP) oversampled metering
- Inter-sample clipping prevention
- Loudness range (LRA)
- Dynamic range / crest factor
- Headroom

## Audio Codecs and Real-Time Engine Constraints

- Uncompressed PCM
- Lossless and low-latency perceptual codecs (FLAC, AAC, Vorbis)
- Psychoacoustic masking / MDCT subband coding
- Gapless looping / encoder-delay priming compensation
- Lock-free, allocation-free DSP audio callbacks
- SIMD-vectorized DSP kernels and block-aligned processing
- Single-producer single-consumer (SPSC) ring buffers
- Atomic parameter passing
- Audio buffer size vs. latency vs. underruns (xruns)
- Denormal floating-point flushing
- Zipper noise / parameter smoothing (linear, one-pole ramping)
- Click-free zero-crossing edits / micro-fades
- Isolated audio worklets / user-gesture playback gating
