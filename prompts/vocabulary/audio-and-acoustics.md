# Spatial, Procedural, and Adaptive Audio Vocabulary

Read when designing, mixing, or auditing spatial 3D audio, acoustic propagation, adaptive music, procedural sound, loudness normalization, or real-time audio DSP pipelines.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Spatialization and Acoustic Propagation](#spatialization-and-acoustic-propagation)
- [Adaptive Music and Procedural Sound Design](#adaptive-music-and-procedural-sound-design)
- [Mixing, Loudness Standards, and Voice Management](#mixing-loudness-standards-and-voice-management)
- [Digital Audio Engineering and Real-Time DSP](#digital-audio-engineering-and-real-time-dsp)

## Spatialization and Acoustic Propagation

- **Spatial rendering:** Spatial audio / head-related transfer function (HRTF) binaural rendering, interaural time and level differences (ITD / ILD), panning models (equal-power stereo, vector base amplitude panning / VBAP, Ambisonics / higher-order Ambisonics scene-based audio, object-based audio), distance attenuation curves (inverse, logarithmic, custom rolloff).
- **Acoustics and propagation:** Occlusion, obstruction, exclusion, diffraction and acoustic portals, early reflections vs. late reverb tail, reverb zones, convolution reverb (impulse responses / IRs) vs. algorithmic reverb (feedback delay networks / FDN), acoustic material absorption, Doppler effect.

## Adaptive Music and Procedural Sound Design

- **Interactive music:** Adaptive / dynamic music, horizontal re-sequencing (beat- and bar-quantized transitions, transition matrices, stingers), vertical remixing (layered stems, parameter-driven crossfades, real-time parameter controls).
- **Sound design and variation:** Ambience beds and point emitters, procedural and Foley synthesis (subtractive, FM, granular, physical modeling), randomized pitch / volume / filter variation, round-robin containers, playback cooldowns and anti-fatigue shaping.

## Mixing, Loudness Standards, and Voice Management

- **Routing and dynamics:** Audio routing graph (buses, sends / returns, submixes, mix snapshots / states), dynamics processing (compression, brickwall limiting, sidechain ducking, noise gating, transient shaping), equalization (parametric EQ, high-pass and low-pass filtering).
- **Loudness compliance:** ITU-R BS.1770 K-weighted loudness metering, LUFS / LKFS (integrated, short-term, momentary), EBU R128 loudness normalization, True Peak (dBTP) and inter-sample clipping prevention, loudness range (LRA), dynamic range and headroom.
- **Voice budgets:** Sound priority, voice limiting, voice stealing, virtualization (tracking silent emitters without DSP cost), audio LOD, polyphony caps.

## Digital Audio Engineering and Real-Time DSP

- **Signal and codec fundamentals:** Sample rate and Nyquist aliasing, bit depth, quantization noise and TPDF dithering, uncompressed PCM vs. lossless and low-latency perceptual codecs (FLAC, AAC, Vorbis), gapless looping and encoder-delay priming compensation.
- **Real-time playback constraints:** Lock-free and allocation-free DSP audio callbacks, ring buffers, audio buffer size vs. latency vs. underruns (xruns), zipper noise and parameter smoothing, click-free zero-crossing edits and micro-fades, isolated audio worklets and user-gesture playback gating.
