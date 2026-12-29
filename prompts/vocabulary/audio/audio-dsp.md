# Audio DSP

## Digital Signal Fundamentals

- Sample rate / Nyquist-Shannon aliasing
- Oversampling
- Resampling / sample-rate conversion
- Bit depth
- Fixed-point vs. floating-point audio (a hard ceiling vs. room far above and below it; process in 32-bit float, reduce at export; an overloaded microphone still clips)
- Quantization noise
- TPDF dithering
- Fast Fourier Transform / FFT and Short-Time Fourier Transform / STFT
- Window functions / overlap-add
- Spectrogram (a picture of sound, to find faults by eye: time across, pitch upward, loud is bright; hum shows as horizontal lines, clicks as vertical)
- Phase response / group delay
- DC offset removal and decibel scales (dBFS, dBTP, dBSPL)

## Digital Filtering

- IIR / biquad filters
- FIR linear-phase filters
- State-variable filters / SVF
- Zero-delay feedback / ZDF topology-preserving virtual-analog filters
- Filter stability / coefficient smoothing
- Parametric EQ / shelving filters
- High-pass, low-pass, bandpass, and notch filters

## Dynamics Processing

- Compression / expansion
- Brickwall limiting / look-ahead limiting
- Sidechain ducking
- Noise gating
- Multi-band dynamics / transient shaping

## Signal Effects

- Delay lines / fractional delay interpolation
- Waveshaping, soft clipping, and modulation effects (chorus, flanger, phaser)
- Phase vocoder time-stretching and pitch-shifting
- Partitioned FFT convolution (uniform and non-uniform zero-latency filtering)

## Loudness Metering

- ITU-R BS.1770 K-weighted loudness metering
- LUFS / LKFS (integrated, short-term, momentary)
- True Peak / dBTP oversampled metering
- Inter-sample clipping prevention
- Loudness range / LRA
- Dynamic range / crest factor

## Audio Codecs

- Uncompressed PCM
- Lossless vs. perceptual codecs (FLAC vs. AAC and Vorbis)
- Lossy transcode / fake lossless (compressed sound saved in a lossless file stays damaged; a hard ceiling near 16 kHz in a spectrogram is a typical sign)
- Psychoacoustic masking / MDCT subband coding
- Gapless looping / encoder-delay priming compensation

## Real-Time Execution

- Lock-free, allocation-free DSP audio callbacks
- SIMD-vectorized DSP kernels and block-aligned processing
- Single-producer single-consumer / SPSC ring buffers
- Atomic parameter passing
- Audio buffer size vs. latency vs. underruns / xruns
- Denormal floating-point flushing
- Zipper noise / parameter smoothing (linear, one-pole ramping)
- Click-free zero-crossing edits / micro-fades
- Isolated audio worklets / user-gesture playback gating
