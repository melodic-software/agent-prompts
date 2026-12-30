# Audio Mixing

## Mix Architecture

- End-to-end gain staging (nominal -18 dBFS RMS calibration and headroom)
- Top-down vs. bottom-up mix workflow (mix-bus glue vs. anchor foundation)
- Hierarchical bus topology (channels, submixes, master bus, print stems)
- Clip-gain pre-fader leveling smoothing vocal dynamics before compression
- Mix automation passes (fader rides, send throws, sweeps, structural mutes)
- Broadcast and cinema stems (Dialogue/Music/Effects DME and filled M&E)
- Stem vs. track (one group, such as all drums, mixed into one file vs. a single recording, such as the snare alone; say which you need)
- Loudness-matched reference A/B checks preventing fatigue and tonal drift
- Mix-template bus discipline maintaining consistent phase and recall
- Calibrated listening level / reference level (room speakers are set with a test signal, so that every mix is judged equally loud)

## Equalization Craft

- Subtractive surgical EQ (high-pass clearing, mud cuts, harshness notches)
- Additive tonal-character EQ (broad shelving, presence lift, air brilliance)
- Frequency-slot carving resolving masking across competing mix elements
- Dynamic EQ attenuating resonant peaks only when level crosses threshold

## Dynamics Craft

- Compressor parameter craft (threshold, ratio, attack, release, knee)
- Serial compression pairing fast peak control with slow optical leveling
- Parallel compression blending crushed bus energy beneath dry transients
- Multiband dynamics taming proximity bloom or harsh upper-mid peaks
- Mix-bus glue compression applying gentle 1–2 dB rhythmic cohesion
- Frequency-selective sidechain ducking clearing space for dialogue clarity
- Split-band and broadband de-essing taming 5–9 kHz vocal sibilance
- Expander and noise-gate cleanup using hysteresis and smooth release tails

## Spatial Staging

- Pan-law compensation (-3 dB / -4.5 dB center attenuation across panorama)
- LCR vs. proportional panning anchoring bass/lead center and spreading pads
- Stereo image (where each sound seems to sit between left and right, and how wide and deep; wide separates, narrow focuses; check it in mono)
- Mid-Side matrix EQ and dynamics (M/S processing tightening mono bass and wide air)
- Haas precedence delay widening (10–30 ms checked for comb filtering)
- Phase alignment and polarity checks across multi-mic drums and dialogue
- Phase-correlation meter and goniometer diagnostics (+1 to -1 phase readout and stereo vector display)
- Front-to-back depth staging via aux sends (dry presence vs. wet decay)
- Reverb pre-delay and early-reflection sizing preserving consonant clarity
- High-pass and low-pass reverb-return filtering preventing muddy buildup
- Mono-sum translation checks auditing center balance and phase collapse

## Mastering Delivery

- Linear-phase vs. minimum-phase mastering EQ (linear phase can ring before a transient; minimum phase does not, but shifts phase)
- Micro-dynamics preservation protecting crest factor against over-limiting
- True-peak brickwall limiting enforcing -1.0 to -2.0 dBTP headroom ceiling
- Bit-depth reduction using TPDF dither and noise shaping to 16-bit PCM
- Integrated loudness targets (-14 LUFS stream, -23 EBU R128, -24 LKFS)
- Loudness range / LRA compliance and dialogue-gated ITU-R BS.1770 anchors
- Codec auditioning and lossy headroom proofing preventing clip overshoot
- Album sequencing, PQ markers, ISRC metadata, and archival master stems
- Loudness normalization (a whole program is turned up or down to one agreed loudness; compression changes loud against quiet)
- Short-term loudness (over a sliding window of three seconds; momentary loudness uses 0.4 seconds)
- Loudness-to-dialogue ratio vs. speech-to-background difference (how much louder the whole mix is than its speech vs. how much louder the speech is than everything under it, in loudness units)
- `Leq(m)` (an average level weighted for the harsh upper middle tones, used to cap how loud movie trailers play; not comparable with LUFS)

## Film Mix Stages

- Premix vs. final mix (an early mix of one group of sounds vs. speech, music, and effects balanced into the finished soundtrack)
- Re-recording mixer / dubbing mixer (balances all prepared sound into the final mix)
- Printmaster (the final combined soundtrack from which release versions are made)
- Near-field mix / home mix (a version balanced on close speakers for listening at home)
