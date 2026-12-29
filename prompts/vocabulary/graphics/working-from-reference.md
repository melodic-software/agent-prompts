# Working from Reference

## Matching a Figure to Pictures

- Image verification / provenance check (before a picture or clip counts as evidence, find its first source, date, and place, and whether it was generated, staged, or altered)
- Reverse engineering a look or effect (list the ways it could have been made, rule some out by clues in the picture, then test the rest with a rough rebuild)
- Master copy in art (copy an admired work closely to learn its maker's methods before making your own; elsewhere, the original from which copies are made)
- Image planes / blueprints vs. single-photo reference (orthographic front/side/back views vs. one perspective photo leaving depth, lens distortion, scale, and unseen sides under-constrained)
- Camera match to a still photo (a virtual camera's position, angle, and field of view are set until known model points land on the photo; then compare or project)
- View-specific distortions in model sheets (drawings of one figure from several sides that no single solid shape can match; choose which view wins before modeling)
- Maquette (a small sculpture made to settle a design; animators also use one to see a drawn figure in three dimensions)
- Pointing (copying a sculpture by marking points on the model and finding the same points, depth included, in the new block)
- Contact digitizing vs. non-contact scanning (a probe touches chosen points, slow but exact, vs. light or lasers catching millions at once)
- Outer contour vs. interior creases (the edge against the background vs. the lines and valleys inside it; an overlap score sees only the first)
- Carving vs. modeling (taking material away, which cannot come back, vs. building from soft material such as clay)
- In the round (sculpture that stands free and must work from every side; relief is made for a front view)

## Raising the Detail

- Relief (forms that stand out from the surface around them, such as a patch, a seam, or a strap)
- Fillet vs. chamfer (an edge rounded off vs. an edge cut flat)
- Shrinkwrapped parts (a patch or strap is moved onto the surface below it, so that it follows the curve instead of cutting through)
- Smooth union / blended join (two shapes melt into one surface where they meet, such as a thumb and a palm, without a line between them)
- Voxel remesh (overlapping parts are rebuilt as one closed mesh)
- Raking light (a lamp from one side, almost along the surface, so that every bump casts a shadow; used by conservators to examine paintings)
- Cavity view (a display mode that marks ridges and valleys, to check relief without color)

## Animating by Hand

- Armature (the jointed metal or wire skeleton inside a stop-motion puppet; some 3D programs use the word for a figure's bones)
- Replacement animation (ready-made figures, faces, or parts are swapped from frame to frame, so that no single puppet or 3D model must bend into every shape)
- Surface gauge (a stand with a pointer that keeps the last position of a puppet's part, so that the next small move can be judged in all three directions)
- Frame toggling (flipping between the live camera picture and the last frames taken, to see a move before it is shot)
- Face kit (one studio's name for a fixed set of printed expressions, used again throughout a film)
- Pop-through vs. rehearsal (the puppet jumps through its main poses to check choreography and length vs. a complete, coarser take)
- Pixilation (stop motion with living people as the puppets; not pixelation)
- Go motion vs. stop motion (a puppet moves during each exposure and blurs as in life vs. holds still and is sharp but choppy; to fake the latter in 3D, omit motion blur)

## Taking Motion from Reference

- Study from life / reference study (watch the real subject at length and note the few traits and movement habits that define it; then check the work against that list)
- Real-world reference for invented things (study something real of similar size or build, such as an elephant for a huge monster, and carry over how it moves)
- Dynamic similarity / Froude number (longer legs swing more slowly, and gaits match only if speed grows with the square root of leg length; give each size its own walk)
- Motion study in serial photographs (one movement split into many still pictures, as Muybridge did with people and animals)
- Stabilizing on the subject vs. the background (a point on the subject is held still to study its pose vs. a fixed point in the scenery to cancel camera movement and see the subject's path)
- Live-action reference / video reference (the animator or a skilled performer is filmed with similar clothes, props, and space, to study weight, timing, and acting, not to trace)
- Exaggeration / pushing the reference (poses, timing, or feeling are made stronger or clearer than in life or the footage; keep some things natural; one pushed alone may stand out)
- Contact, down, passing, and up (the four poses that carry a walk: both feet on the ground, weight sinking, legs crossing, body highest)
- Flare / landing flare (just before touchdown a flyer tilts up to trade speed for lift; without it, a landing looks like a glide that simply stops)
- Blocking in stepped keys (each main pose is held until the next one, so that poses are judged before the movement between them)
- Spline and polish passes (the computer fills in the movement between the poses, then arcs, offsets, and small details are refined)
- Path of action vs. spacing (where a part travels vs. how far it moves in each frame; when one curve controls both, fast arcs go flat)
- Motion path / arc tracking (the route of a hand, foot, or nose drawn over many frames, to find kinks)
- Stray keyframe / rogue key (one leftover or misplaced key makes a body or camera hitch for a moment; look for spikes in the curves of its value and speed)
- Twinning (both sides of the body mirror each other, which often looks lifeless)
- Visible hand of the animator (movement too straight, even, or neat shows that someone placed it; vary the speed, bend the path, and wind up before big moves)

## Measuring Motion against a Video

- Video motion analysis (measure speed from a clip: a known length, as far away as the subject, sets the scale; count time at the filming, not playback, frame rate)
- Pose estimation (a program finds body landmarks, such as knees and wrists, in each picture of a video)
- Human mesh recovery / HMR (a trained model rebuilds a person's 3D pose and body surface from one picture; hidden parts are guesses, and video results often jitter)
- Joint position error vs. share of correct joints (MPJPE vs. PCK: the average distance from the reference joints vs. how many are close enough for the size of the body)
- Dynamic time warping (lines up two movements that run at different speeds, so that matching moments are compared)
- System identification / parameter estimation (find the mass, friction, or stiffness that makes a simulation match filmed motion; several sets may fit, so test them on a second clip)
