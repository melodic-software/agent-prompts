# Character Animation

## Animation Principles

- Anticipation / wind-up (a smaller move first, often the opposite way, that gathers force and readies the viewer; leaving it out makes the action a surprise)
- Follow-through vs. overshoot and settle (loose parts trail on after the body stops vs. the pose itself goes slightly past its end and eases back; both avoid a dead stop)
- Overlapping action and drag (parts of a body move at different times and rates, and loose or heavy ones trail behind; if all move as one, it looks stiff)
- Squash and stretch (flattening and lengthening make a thing look soft; keep its volume constant, or it seems to shrink and grow; rigid things stay as they are)
- Arcs vs. ballistic motion (limbs swing along curves vs. a body's center in free flight keeps to one parabola and falls ever faster; slowing before contact looks fake)
- Secondary motion (cloth, hair, and flesh driven by the main movement; without it a figure can look stiff; unlike a secondary action, it is not done on purpose)
- Staging
- Easing curves (how speed changes between two key poses; constant speed looks robotic, so let things speed up as they start and slow as they stop)
- Spacing / timing charts
- Keyframe animation vs. motion capture vs. procedural animation (posed by hand vs. recorded from a performer vs. computed by rules or physics; mix them, as in a recorded walk with computed foot placement)
- Pose-to-pose vs. straight-ahead (main poses first, then the frames between, for control of timing, vs. frame by frame in order, lively but apt to lose timing and size)
- Layered animation / layered approach (a keyframing order: time the part that drives the rest, often the hips, first, then the others; not an engine's mixing of clips by body part)
- Smear frames, elongated vs. multiples (a fast part is stretched into one long shape vs. drawn several times over, so quick motion reads; overuse clutters the picture)
- Animation cancelling / cancel windows
- Secondary action (a smaller action that supports the main one and must never outshine it)
- Body English (a body leans or twists as if to steer what it no longer controls; acting it out makes a faked landing or join believable)
- Weight shift (the hips carry the body's weight over one leg before the other foot lifts; beginners often leave it out, and the step looks off balance)
- Kinetic chain (in a throw or swing, power passes from legs to hips, trunk, arm, and hand, each starting as the one before peaks; do not move the arm alone)
- Center of gravity over the base of support (a still, standing figure plus its load must balance above the area its feet span, or the load looks weightless or the figure about to fall)
- Appeal (whatever people like to look at in a design or movement: charm, simplicity, magnetism; not the same as cute)
- Texture in timing / contrast in timing (fast moves, slow moves, and holds are set against each other; one even pace, however smooth, feels mechanical)
- Tame and tsume (slow gathering of force, then quick release; a common pattern in Japanese animation)
- Curve overshoot (the computed line between two keys swings past them, so a foot sinks into the floor; an error, not a chosen overshoot)
- Floaty / weightless motion (a body glides as if it had no mass; vary its speed, show the push-off, and let it sink on landing; in games also said of slow acceleration)

## Skeletal Rigging

- Skeleton hierarchy / bind pose / rest pose (bones linked parent to child, and the pose the skin was attached in, the only one that leaves it undeformed)
- Control-rig vs. deform-skeleton separation (a few named handles, such as wing speed or jaw, that animators move vs. the hidden bones that bend the mesh; plan both before animating)
- Driver / driven key (one control sets other values by rule, such as wheel turn from distance traveled, so one edit keeps every linked part in step)
- Space switching (world, root, pelvis, prop parent constraints)
- Gimbal lock Euler rotation-order selection and curve cleanup
- Joint limits vs. points of articulation (how far each joint may turn vs. how many joints a figure has; list the actions it must do, then plan both)
- Skin weights / weight painting (painted values say how strongly each bone pulls each point of a surface; repaint them when a sleeve follows the wrong arm)
- Linear blend skinning / LBS vs. dual-quaternion skinning / DQS (how bones bend a surface: the usual method pinches a twisted forearm like a candy wrapper vs. one that keeps it thick but can bulge at bends)
- Blend shapes / morph targets / shape keys (sculpted versions of one mesh, mixed by weights; all need the same points in the same order, so make them from one model)
- Corrective blend shapes / combination shapes (a sculpted fix for skin that bends badly in a pose / one driven by other shapes, for when they mix badly)
- Facial rigging (FACS: a system that describes every visible face movement as action units, the smallest movements, made by one or a few muscles)
- Viseme vs. phoneme (the mouth shape that several speech sounds share vs. one speech sound; map many to one, and always close the lips on M, B, and P)
- Coarticulation (neighboring speech sounds change each other's mouth shape, so fixed shapes in a row look wrong)
- Shared skeleton (the same bone names, order, and rest pose for all who move alike, so one clip plays on each; different proportions still need retargeting)
- Animation retargeting (motion moved to a skeleton with other joints or proportions; if these differ much, feet slide and hands miss targets, so check contacts)
- Motion-capture cleanup (filling gaps, removing jitter, and fixing swapped marker labels in a recording; takes time, and too much smoothing dulls sharp moves)
- Curve quantization
- Animation compression
- Pose mirroring

## Motion Blending

- State-machine blend trees
- 1D / 2D blend spaces
- Layered masks / bone masks
- Additive vs. override animation layer (changes are added on top of the movement below vs. replace it; either way the base stays intact and the layer can be muted)
- Root motion vs. in-place motion
- Phase matching / foot sync markers
- Motion matching
- Trajectory prediction
- Inertialization
- Cross-fade blending vs. animation pop (one clip fades into the next vs. a sudden jump between poses, often as a hand takes hold; blend it, or reach with inverse kinematics)
- Distance matching vs. pose warping (a clip advances by distance moved, not by time, vs. its pose is bent to fit the path; stride warping fits step length to the real speed)
- Animation events / notifies
- Motion warping (a recorded movement is bent so that it ends at a chosen place)

## Procedural Kinematics

- Forward kinematics / FK
- Inverse kinematics / IK (fix where a hand or foot must be, and the joints behind it are worked out; lock contacts this way when bodies differ in proportion)
- Two-bone IK vs. FABRIK / CCD vs. spline IK (exact answer for an arm or leg vs. repeated approximation for longer chains vs. bones laid along one curve, for tails and tentacles)
- Foot planting / foot locking / counter-animation (a planted foot is pinned to its spot, or moved back exactly as far as the body moves forward, for the whole contact)
- Foot sliding / foot skate (a planted foot drifts over the ground: travel and steps disagree, often after editing or retargeting; pin it until it should lift)
- Terrain adaptation
- Look-at constraint vs. aim offset (a bone is turned by calculation to face a target vs. ready-made aiming poses are blended on top of a clip)
- Empirical kinematic reconstruction (fitting motion from measured tracking data)
- Phase-integrated cyclic animation (order-independent frequency integration)
- Gait duty factor and alternating tripod gait (stance-cycle fraction and multi-legged stability)

## Physics-Driven Motion

- Passive vs. active motion (a coat moves only when the body or wind moves it vs. a living tail can also move itself, so animate that part separately)
- Spring-damper secondary motion / spring bones (hair, tails, and straps swing by calculation, not by hand; stiffness pulls them back to their pose, damping calms the wobble)
- Ragdoll, full vs. partial (physics moves the whole limp body vs. only what lies below a chosen joint, by a blend weight, while animation drives the rest)
- Active / powered ragdoll (joint motors pull a simulated body toward an animated pose, so it braces and flails as it falls; motor strength sets stiff to limp)
- Stable-PD / SPD joint-torque pose-tracking controllers
- Ragdoll-to-animation get-up pose matching and state blending (blend from the pose in which the body landed into a fitting get-up clip; going limp, pass on the clip's speed, or it snaps)
- Physical vs. canned hit reactions (computed from where and how hard a body was struck vs. one fixed clip that plays the same each time and ignores ground, walls, and force)
- Directional additive hit-reactions
- Muscle and skin simulation / muscle system (bones drive muscles, muscles move fat, and skin slides over them; a thick soft layer lags and jiggles, a lean animal's barely moves)
- Rigged vs. simulated cloth, hair, and props (moved by bones, which any object can have, so it hits the planned pose, vs. by physics, which reacts by itself but is hard to direct)
- Contact deformation (skin dents or bulges where something presses on it, such as a hand on a face; plain skinning lets the parts pass into each other)
- Reaction delay and force mismatch (the time between a hit and the visible response; a reaction too weak or too strong for the push; both make a hit less believable)
