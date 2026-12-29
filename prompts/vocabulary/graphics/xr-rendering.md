# XR Rendering

## Stereoscopic Pipeline

- Binocular vs. monocular depth cues (the two eyes' differing views, which show nearby normal maps and picture cards as flat, vs. size, overlap, and shading, seen on any screen)
- Native stereo vs. stereo conversion (shot or rendered once per eye vs. depth added later to one flat picture; check smoke, glass, and picture cards in both eyes)
- Single-pass instanced and multi-view stereo rendering
- Interpupillary distance / IPD and eye-separation scale fidelity
- Head-coupled perspective / fish-tank VR (a flat screen seems deep when redrawn for one tracked viewer's eyes; a second viewer sees it bent)
- Vergence-accommodation conflict mitigation
- Stereo comfort depth budget (avoiding near-clip and extreme parallax strain)
- Fixed and eye-tracked foveated rendering (peripheral shading-rate reduction)
- Multi-resolution shading and radial density masking
- Optical lens barrel distortion and lateral chromatic pre-warp
- Canted angled eye frustums and asymmetric projection matrices
- Stereo-consistent screen-space shaders (eliminating binocular rivalry)
- Compositor quad, cylinder, and equirectangular crisp UI layers
- Eye-buffer supersampling and sharpening for high-frequency text
- Forward MSAA preference over temporal blur in stereoscopic headsets
- Stereoscopic shadow and reflection parity across left and right views

## XR Frame Pacing

- Motion-to-photon latency budgeting (sub-20 ms head-turn response)
- Late latching (updating view pose immediately before GPU rasterization)
- Asynchronous Timewarp / ATW rotational reprojection
- Asynchronous Spacewarp / ASW and motion-vector frame synthesis
- Positional depth-buffer reprojection (translation-aware late correction)
- Low-persistence display strobing (eliminating head-turn motion smear)
- Refresh-rate lock (every frame meets the headset's active rate, such as 72, 90, or 120 Hz, because missed frames cause judder and discomfort)
- Standalone mobile-headset thermal and battery headroom budgeting
- Dynamic foveation and resolution scaling under GPU frame spikes
- Phase-synced frame submission and compositor timing pacing
- Per-eye draw-call and fill-rate overhead budgeting

## Spatial Tracking

- 3DoF vs. 6DoF head and controller tracking (rotational vs. positional and rotational)
- Room-scale guardian and play-space boundary warnings
- Seated vs. standing eye-height calibration and floor-level anchoring
- Eye-height scaling (a headset viewpoint set too low tends to make things look bigger, too high smaller, mostly in bare scenes; match the wearer's eye height)
- Articulated hand presence and physics-hand solid collision
- OpenXR action-set and interaction-profile input abstraction
- Optical hand-tracking gestures and gaze-plus-pinch indirect interaction
- Two-handed object manipulation and ergonomic reach envelopes

## Comfort Locomotion

- Teleportation arc locomotion with destination preview
- Discrete snap-turning vs. smooth yaw rotation options
- Dynamic comfort tunneling / peripheral vignette during acceleration
- Stable artificial horizon reference (cockpit or static world anchors)
- Zero forced or unprompted camera motion (preventing vection sickness)
- Neck-strain avoidance (placing primary UI in neutral eye-level bands)

## Mixed Reality Compositing

- Video passthrough vs. optical see-through displays (camera-reprojected MR vs. additive AR)
- Real-time environment depth occlusion (virtual objects behind real furniture)
- Shadow catcher vs. occluder / holdout object (invisible copy of a real surface that shows only shadows cast on it, so added objects look grounded, vs. one that hides things behind it)
- Scene-mesh reconstruction and semantic plane detection (walls, floors, tables)
- Digital twin (a virtual copy fed by data from the real thing, to try risky changes on; list what must be true and what may be approximate)
- Persistent world-locked spatial anchors and multi-user co-location
- Real-world lighting and environmental reflection-probe estimation
- Additive-display black-as-transparent contrast budgeting
- Angular-size UI legibility (degrees of visual angle and PPD budgets)
- World-locked vs. body-locked vs. head-locked diegetic interfaces
- Depth-matched reticle and laser-pointer placement (avoiding double vision)
- Passthrough edge-feathering and portal transitions between MR and VR
- Privacy-preserving local-only spatial mesh processing
