# Game Input

## Action Mapping

- Logical action abstraction (inputs mapped to semantic actions)
- Physical scancode vs. locale character-symbol key binding
- Action-set hot-switching across gameplay modes
- Rebind conflict resolution policies (swap, unbind, or contextual sharing)
- Digital, 1D-axis, and 2D-vector action value types
- Input context stacks (gameplay, vehicle, UI, photo-mode layers)
- Context-priority consumption and pass-through flags
- Trigger states (pressed, held, released, tap, double-tap)
- Chorded inputs and modifier-key combinations
- Hold-duration thresholds and charge-release disambiguation
- Simultaneous opposite cardinal direction / SOCD resolution
- Multi-device hot-swap stability and active-glyph switching
- Mixed-input parity (simultaneous pointer and analog stick)
- Per-profile and per-character control binding layers
- Input-focus handoff on window blur, overlay, and disconnect

## Input Devices

- Raw pointer delta sampling (bypassing host pointer acceleration)
- Physical sensitivity calibration (cm-per-360 turn distance)
- Focal-length / monitor-distance ADS sensitivity scaling
- Axial vs. radial vs. scaled-radial analog deadzones
- Outer-ring deadzone clamping and square-to-circle gate mapping
- Anti-deadzone compensation and stick-drift calibration
- Non-linear stick response curves (linear, power, dual-zone, S-curve)
- Turn-rate acceleration and ramp-up delay timers
- Gyro aiming (world-space vs. local-space yaw/roll modes)
- Flick-stick directional snapping and gyro ratcheting pause
- Gyro auto-calibration and stillness-threshold zeroing
- Virtual touch thumbsticks (fixed vs. floating origin)
- Touch aim-zone gestures, claw-grip layouts, and edge-rejection guards
- Pinch, swipe, and multi-touch gesture disambiguation

## Input Timing

- High-frequency device polling and input-queue draining
- Sub-frame input timestamps and intra-tick event ordering
- Input-latency pipeline budgeting (scan, poll, sim, present)
- Local latency / input lag vs. network latency (from a press to the picture on one machine vs. the trip between machines; players call both lag, so ask)
- Low-latency frame-queue pacing (render-ahead limiting)
- Hardware debouncing and software chatter filtering
- Fixed-tick input sampling and latched edge flags
- Deterministic input-frame serialization and replay logs
- Bit-packed per-tick input commands for network transport
- Input sanitization and out-of-range axis clamping
- Automated scripted input playback and soak-test injection

## Haptic Feedback

- Asymmetric dual-motor rumble (low-frequency heavy vs. high-frequency crisp)
- Linear resonant actuator / LRA wideband haptic waveforms
- Audio-to-haptic waveform synthesis and transient filtering
- Adaptive trigger resistance curves (wall, click, vibration, slope)
- Spatialized left-right haptic panning for directional impacts
- Haptic priority ducking and anti-fatigue amplitude caps
- Continuous surface-texture micro-vibrations
- Distance-attenuated explosion and shockwave rumble
- Controller speaker and light-bar diegetic status cues
- Force-feedback steering wheel torque and self-aligning curves
- Motion-platform telemetry cues (pitch, roll, heave)
- Per-channel haptic intensity scaling and hardware fallback degradation
