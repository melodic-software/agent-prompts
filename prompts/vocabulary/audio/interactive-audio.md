# Interactive Audio

## Adaptive Music

- Adaptive / dynamic music systems (music that answers what happens in play; chance alone does not count)
- Horizontal re-sequencing (the game moves from one whole section of music to another as play changes)
- Beat- and bar-quantized transitions (the change waits for the next beat or bar)
- Vamp (a few bars repeat until the signal to go on)
- Transition matrices
- Exit / entry cues
- Musical stingers (a very short piece of music that marks a moment)
- Vertical remixing (layered stems)
- Parameter-driven stem crossfades
- Real-time parameter controls / RTPCs
- Tempo / beat grid synchronization
- Musical intensity curves
- Audio-reactive visuals / music visualization (loudness, beat, or bass drives size, color, or speed; list which sound feature moves what before building)

## Runtime Sound Sources

- Ambience beds
- Point emitters / multi-position emitters
- Volumetric / spline sound emitters
- Procedural sound synthesis
- Surface-material footstep and impact switches
- Randomized pitch / volume / filter variation
- Round-robin / shuffle containers (versions of a sound play in a fixed order vs. at random, but each once before any returns)
- Auditory icon (an everyday sound that resembles what it stands for, such as a heartbeat)
- Playback cooldowns / instance throttling
- Anti-fatigue shaping

## Dynamic Mixing

- Mix snapshots / mix states
- State-driven bus transitions
- Dynamic importance / HDR mixing (the most important or loudest sounds win, and the rest step back)
- Dynamic-range mix presets (home theater, headphones, late-night)

## Runtime Playback

- Audio event vs. audio file (the name that game code calls to start or stop a sound vs. a recording; one event may use many files)
- Sound priority / audio prioritization
- Voice limiting
- Voice stealing (quietest, oldest, lowest-priority)
- Virtualization (silent emitter tracking)
- Audio LOD
- Polyphony caps
- Audio-bank streaming vs. memory-resident SFX
- Dialogue localization / subtitle synchronization

## Sound Taxonomy

- IEZA framework (a research framework with four kinds of game sound: interface, effect, zone for the place, and affect for the mood)

## System Constraints

- Look-ahead scheduling (sounds are planned a moment early on the exact audio clock, because the program's own timer is unsteady)
- Output latency (the time from handing over a sound until the speaker plays it)
- Weekly sound allowance (how much sound in a week is held safe for the ears, shown as the share already used)
