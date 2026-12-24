# Character Animation

## Animation Principles and Timing

- Anticipation
- Follow-through / overshoot
- Overlapping action
- Squash and stretch
- Arcs
- Secondary motion
- Staging
- Easing curves
- Spacing / timing charts
- Pose-to-pose vs. straight-ahead
- Smear frames
- Animation cancelling / cancel windows

## Skeletal Rigging and Deformation

- Skeleton hierarchy / bind pose
- Control-rig vs. deform-skeleton separation
- Space switching (world, root, pelvis, prop parent constraints)
- Gimbal lock Euler rotation-order selection and curve cleanup
- Joint limits / angular constraints
- Linear blend skinning (LBS)
- Dual-quaternion skinning (DQS)
- Blend shapes / morph targets
- Corrective blend shapes
- Facial rigging (FACS: a system that describes every visible face movement as action units, the smallest movements, made by one or a few muscles)
- Visemes and automated lip-sync
- Animation retargeting
- Motion-capture cleanup and skeletal retargeting
- Curve quantization
- Animation compression
- Pose mirroring

## Motion Graphs and Blending

- State-machine blend trees
- 1D / 2D blend spaces
- Layered masks / bone masks
- Additive animation
- Root motion vs. in-place motion
- Phase matching / foot sync markers
- Motion matching
- Trajectory prediction
- Inertialization
- Cross-fade blending
- Pose warping / stride warping
- Animation events / notifies

## Kinematics and Physics-Driven Motion

- Forward kinematics (FK)
- Inverse kinematics (IK)
- Two-bone IK / FABRIK / CCD
- Foot planting / foot locking
- Foot-skate suppression
- Terrain adaptation
- Look-at / aim-offset constraints
- Procedural animation
- Spring-damper secondary motion
- Ragdoll
- Active / powered ragdoll
- Stable-PD (SPD) joint-torque pose-tracking controllers
- Ragdoll-to-animation get-up pose matching and state blending
- Physical hit reactions
- Directional additive hit-reactions
- Hair / fur strands and cloth simulation
