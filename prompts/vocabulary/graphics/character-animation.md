# Character Animation

## Animation Principles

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
- Secondary action (a smaller action that supports the main one and must never outshine it)
- Body English (a body leans or twists as if to steer what it no longer controls; acting it out makes a faked landing or join believable)
- Appeal (whatever people like to look at in a design or movement: charm, simplicity, magnetism; not the same as cute)
- Tame and tsume (slow gathering of force, then quick release; a common pattern in Japanese animation)
- Curve overshoot (the computed line between two keys swings past them, so a foot sinks into the floor; an error, not a chosen overshoot)

## Skeletal Rigging

- Skeleton hierarchy / bind pose
- Control-rig vs. deform-skeleton separation
- Space switching (world, root, pelvis, prop parent constraints)
- Gimbal lock Euler rotation-order selection and curve cleanup
- Joint limits / angular constraints
- Linear blend skinning / LBS
- Dual-quaternion skinning / DQS
- Blend shapes / morph targets
- Corrective blend shapes
- Facial rigging (FACS: a system that describes every visible face movement as action units, the smallest movements, made by one or a few muscles)
- Visemes and automated lip-sync
- Coarticulation (neighboring speech sounds change each other's mouth shape, so fixed shapes in a row look wrong)
- Animation retargeting
- Motion-capture cleanup and skeletal retargeting
- Curve quantization
- Animation compression
- Pose mirroring

## Motion Blending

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
- Motion warping (a recorded movement is bent so that it ends at a chosen place)

## Procedural Kinematics

- Forward kinematics / FK
- Inverse kinematics / IK
- Two-bone IK / FABRIK / CCD
- Foot planting / foot locking
- Foot-skate suppression
- Terrain adaptation
- Look-at / aim-offset constraints
- Procedural animation
- Empirical kinematic reconstruction (fitting motion from measured tracking data)
- Phase-integrated cyclic animation (order-independent frequency integration)
- Gait duty factor and alternating tripod gait (stance-cycle fraction and multi-legged stability)

## Physics-Driven Motion

- Spring-damper secondary motion
- Ragdoll
- Active / powered ragdoll
- Stable-PD / SPD joint-torque pose-tracking controllers
- Ragdoll-to-animation get-up pose matching and state blending
- Physical hit reactions
- Directional additive hit-reactions
- Hair / fur strands and cloth simulation
- Reaction delay and force mismatch (the time between a hit and the visible response; a reaction too weak or too strong for the push; both make a hit less believable)
