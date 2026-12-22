# Game Cameras

## Projections, Dimensions, and Perspectives

- Orthographic projection (zero foreshortening)
- Perspective projection (pinhole frustum and focal length)
- Axonometric projection family
- True isometric projection (35.264-degree pitch, 45-degree yaw)
- 2:1 dimetric projection (pixel-aligned isometric ratio)
- Trimetric projection (three-axis foreshortening)
- Oblique projection (cabinet, cavalier, and top-down wall-height)
- Fixed-angle diorama and 2.5D sprite-in-3D perspective
- Near and far clip planes with depth-precision budgeting
- Asymmetric frustum and oblique near-plane clipping
- Dolly zoom (focal-length vs. distance compensation)
- Parallax depth layers and depth-ratio scroll speeds

## Camera Rigs and Viewpoint Archetypes

- First-person view (FPV) rig and viewmodel separation
- Third-person follow (TPV) orbit rig
- Over-the-shoulder (OTS) offset framing and shoulder swap
- Top-down and angled tactical strategy camera
- Side-scrolling 2D chase camera
- Pan-tilt-zoom (PTZ) security and observation rig
- Rail and spline-constrained camera tracks
- Fixed-angle and pre-framed security-style camera cuts
- Free-look, spectator, and photo-mode camera rigs
- Target lock-on framing and focus weighting
- Boss-arena and combat framing anchor overrides
- Camera-relative vs. character-relative movement basis

## Framing, Tracking, and Occlusion Handling

- Spring-arm occlusion pullback and collision whisker probes
- Foreground cutaway, dither-fade, and silhouette X-ray transparency
- Camera priority stack and weighted blend curves
- Framing deadzone and soft-zone damping margins
- Platform-snap vertical grounding (filtering micro-jumps)
- Look-ahead lead bias (facing and velocity offsets)
- Room-snap camera bounds and screen-to-screen scroll transitions
- Camera confinement volumes and hard boundary clamping
- Dynamic zoom-to-fit and speed-scaled framing distance
- Multi-target group framing and bounding-box centroid tracking
- Critically damped follow smoothing and rotation lag
- Horizon leveling and automatic slope-pitch alignment
- Wall-proximity nudge and corner-clipping prevention

## Aspect Scaling, Multi-View, and Gameplay Framing

- Hor+ vs. Vert- field-of-view aspect scaling
- Ultrawide safe-framing and HUD anchor margins
- Letterboxing, pillarboxing, and windowboxing aspect guards
- Split-screen viewport layouts (horizontal, vertical, quad)
- Dynamic merge-and-split co-op camera boundaries
- Picture-in-picture (PiP) secondary render viewports
- Rule-of-thirds and golden-ratio gameplay composition
- Cutscene-to-gameplay seamless camera handoff

## Cutscene Choreography Pipelines

- Real-time multi-track sequencer choreography (camera, animation, audio, lighting tracks)
- Pre-rendered FMV video vs. real-time in-engine cutscene trade-offs
- Deterministic offline movie-render capture with fixed-step lockstep and TAA warmup frames
- Cutscene pre-roll streaming and asset residency pinning before playback
- Atomic cutscene skip with fast-forward world-state and audio mutation
