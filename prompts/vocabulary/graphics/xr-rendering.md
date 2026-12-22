# XR Rendering

## Stereoscopic Optics and Stereo Pipeline

- Single-pass instanced and multi-view stereo rendering
- Interpupillary distance (IPD) and eye-separation scale fidelity
- Vergence-accommodation conflict mitigation
- Stereo comfort depth budget (avoiding near-clip and extreme parallax strain)
- Fixed and eye-tracked foveated rendering (peripheral shading-rate reduction)
- Multi-resolution shading and radial density masking
- Optical lens barrel distortion and lateral chromatic pre-warp
- Canted (angled) eye frustums and asymmetric projection matrices
- Stereo-consistent screen-space shaders (eliminating binocular rivalry)
- Compositor quad, cylinder, and equirectangular crisp UI layers
- Eye-buffer supersampling and sharpening for high-frequency text
- Forward MSAA preference over temporal blur in stereoscopic headsets
- Stereoscopic shadow and reflection parity across left and right views

## Latency, Reprojection, and Frame-Rate Lock

- Motion-to-photon latency budgeting (sub-20 ms head-turn response)
- Late latching (updating view pose immediately before GPU rasterization)
- Asynchronous Timewarp (ATW) rotational reprojection
- Asynchronous Spacewarp (ASW) and motion-vector frame synthesis
- Positional depth-buffer reprojection (translation-aware late correction)
- Low-persistence display strobing (eliminating head-turn motion smear)
- Strict 72 / 90 / 120 Hz refresh-rate lock (zero frame-drop tolerance)
- Standalone mobile-headset thermal and battery headroom budgeting
- Dynamic foveation and resolution scaling under GPU frame spikes
- Phase-synced frame submission and compositor timing pacing
- Per-eye draw-call and fill-rate overhead budgeting

## Tracking, Locomotion, and Comfort Ergonomics

- 3DoF (rotational) vs. 6DoF (positional and rotational) head and controller tracking
- Room-scale guardian and play-space boundary warnings
- Seated vs. standing eye-height calibration and floor-level anchoring
- Teleportation arc locomotion with destination preview
- Discrete snap-turning vs. smooth yaw rotation options
- Dynamic comfort tunneling / peripheral vignette during acceleration
- Stable artificial horizon reference (cockpit or static world anchors)
- Zero forced or unprompted camera motion (preventing vection sickness)
- Articulated hand presence and physics-hand solid collision
- OpenXR action-set and interaction-profile input abstraction
- Optical hand-tracking gestures and gaze-plus-pinch indirect interaction
- Two-handed object manipulation and ergonomic reach envelopes
- Neck-strain avoidance (placing primary UI in neutral eye-level bands)

## Mixed Reality, Passthrough, and Spatial Legibility

- Video passthrough (camera-reprojected MR) vs. optical see-through (additive AR)
- Real-time environment depth occlusion (virtual objects behind real furniture)
- Scene-mesh reconstruction and semantic plane detection (walls, floors, tables)
- Persistent world-locked spatial anchors and multi-user co-location
- Real-world lighting and environmental reflection-probe estimation
- Additive-display black-as-transparent contrast budgeting
- Angular-size UI legibility (degrees of visual angle and PPD budgets)
- World-locked vs. body-locked vs. head-locked diegetic interfaces
- Depth-matched reticle and laser-pointer placement (avoiding double vision)
- Shadow-catcher planes grounding virtual assets onto physical surfaces
- Passthrough edge-feathering and portal transitions between MR and VR
- Privacy-preserving local-only spatial mesh processing
