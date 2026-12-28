# Working from Reference

## Matching a Figure to Pictures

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
- Replacement animation (whole faces or mouths, made in advance, are swapped from frame to frame instead of being reshaped)
- Surface gauge (a stand with a pointer that keeps the last position of a puppet's part, so that the next small move can be judged in all three directions)
- Frame toggling (flipping between the live camera picture and the last frames taken, to see a move before it is shot)
- Face kit (one studio's name for a fixed set of printed expressions, used again throughout a film)
- Pop-through vs. rehearsal (the puppet jumps through its main poses to check choreography and length vs. a complete, coarser take)
- Pixilation (stop motion with living people as the puppets; not pixelation)

## Taking Motion from Reference

- Motion study in serial photographs (one movement split into many still pictures, as Muybridge did with people and animals)
- Live-action reference (a performer, often the animator, is filmed to study weight, timing, and acting; the film is a guide and is not traced)
- Pushing the reference (poses and timing are made stronger or clearer than in the film)
- Contact, down, passing, and up (the four poses that carry a walk: both feet on the ground, weight sinking, legs crossing, body highest)
- Blocking in stepped keys (each main pose is held until the next one, so that poses are judged before the movement between them)
- Spline and polish passes (the computer fills in the movement between the poses, then arcs, offsets, and small details are refined)
- Path of action vs. spacing (where a part travels vs. how far it moves in each frame; when one curve controls both, fast arcs go flat)
- Motion path / arc tracking (the route of a hand, foot, or nose drawn over many frames, to find kinks)
- Twinning (both sides of the body mirror each other, which often looks lifeless)

## Measuring Motion against a Video

- Pose estimation (a program finds body landmarks, such as knees and wrists, in each picture of a video)
- Joint position error vs. share of correct joints (MPJPE vs. PCK: the average distance from the reference joints vs. how many are close enough for the size of the body)
- Dynamic time warping (lines up two movements that run at different speeds, so that matching moments are compared)
