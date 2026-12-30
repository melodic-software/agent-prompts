# Game Cameras

## Camera Projections

- Orthographic projection (parallel lines of sight, so things keep their size at any distance; tilted faces still look shorter)
- Perspective projection / pinhole camera model (sight lines meet at the camera, so far things look smaller; a thing coming straight at it grows in place; longer focal length, narrower view)
- Axonometric projection family
- True isometric projection (35.264-degree pitch, 45-degree yaw)
- 2:1 dimetric projection (pixel-aligned isometric ratio)
- Trimetric projection (each of the three axes is foreshortened by a different amount)
- Oblique projection (cabinet, cavalier, and top-down wall-height)
- Fixed-angle diorama and 2.5D sprite-in-3D perspective
- View frustum / camera frustum (the space a perspective camera sees, a pyramid without its tip; things fully outside need no drawing, but their shadows may fall into view)
- Near and far clip planes with depth-precision budgeting
- Off-axis projection / asymmetric frustum vs. oblique near-plane clipping (view skewed for an off-center eye, as at a window, vs. near cutoff tilted onto a mirror, so things behind the mirror stay out of its picture)
- Parallax depth layers and depth-ratio scroll speeds

## Named Game Views

- Bird's-eye view / straight top-down view (looking straight down: only roofs, heads, and shoulders; nothing shows its front)
- 3/4 top-down view (looking down, yet roofs and fronts both show; walls run level with the screen, far things keep their size)
- High-angle perspective view (ground like a board from above; far things shrink, upright edges lean together)
- Flat side view (profile figures on a line of ground; no second side of a box can be seen)
- Side view in a 3D place (play stays left, right, up, and down while boxes show depth)
- Belt-scroll view (tilted side view of a wide walkable band; higher on the band means farther away)
- One composed scene seen from the front (small figures walk before and behind the things in it, sometimes growing smaller toward the back)
- Cutaway view (outer wall, roof, or earth removed, so several rooms show at once)
- Map view / overworld map (the playing field is a map; one marker stands for a whole town, army, or party and is not drawn to scale)
- Game shown on a tabletop vs. as a flat board (solid pieces that cast shadows on a table vs. tiles or signs with no ground or depth)
- Curved-world view / world bending / rolling log effect (the ground bends down in the distance, so roofs rise over a near horizon)
- Camera so far back that the hero is tiny and the place dominates
- World seen at insect size (everyday things tower like houses over a small hero)
- Isometric, top-down, three-quarter, and 2.5D as loose labels (ask whether two walls turn, fronts show, or far things shrink)

## Camera Rigs

- Virtual camera in an engine vs. rendering camera (a described viewpoint that can take control vs. the one camera that draws the picture; a chooser script picks a viewpoint and blends)
- First-person view / FPV rig and viewmodel separation
- Third-person follow / TPV orbit rig
- Over-the-shoulder / OTS offset framing and shoulder swap
- Top-down and angled tactical strategy camera
- Side-scrolling 2D chase camera
- Pan-tilt-zoom / PTZ security and observation rig
- Rail and spline-constrained camera tracks
- Fixed-angle and pre-framed security-style camera cuts
- Free-look, spectator, and photo-mode camera rigs
- Target lock-on framing and focus weighting
- Boss-arena and combat framing anchor overrides
- Camera-relative vs. character-relative movement basis

## Camera Behavior

- Follow target vs. look-at target (what the camera moves along with vs. what it turns toward; often the same thing, but each can be set alone)
- Spring-arm occlusion pullback and collision whisker probes
- Camera-to-target occluder dither-fade, cutaway, and silhouette X-ray (fading or cutting foreground walls and roofs blocking line of sight to the player)
- Camera priority stack and weighted blend curves
- Framing deadzone and soft-zone damping margins
- Platform-snap vertical grounding (filtering micro-jumps)
- Look-ahead lead bias (facing and velocity offsets)
- Room-snap camera bounds and screen-to-screen scroll transitions
- Single fixed screen vs. flip-screen (nothing lies beyond the edge vs. the edge jumps to the next still picture)
- Forced scrolling (the picture slides by itself and the player must keep up)
- Wraparound screen (whatever leaves at one edge comes in at the opposite one)
- Grid-based first-person movement (the view jumps one square or a quarter turn at a time)
- Node-based navigation, still or panoramic (each click jumps to the next standing point: fixed pictures vs. a round picture to turn in)
- Camera confinement volumes and hard boundary clamping
- Dynamic zoom-to-fit and speed-scaled framing distance
- Multi-target group framing and bounding-box centroid tracking
- Critically damped follow smoothing and rotation lag
- Horizon leveling and automatic slope-pitch alignment
- Wall-proximity nudge and corner-clipping prevention
- Camera attractor / cue focus (a place that pulls the camera toward it when the player is near)
- Through-the-lens camera control (say where on screen a subject should sit and how large; software then works out where the camera must stand and point)
- Shot quality score (a program's rating of how clearly a camera sees its target; whether the shot is good is still for a person to judge)
- Minimum shot duration vs. activation delay (an automatic camera must stay this long vs. waits this long before it switches to a new one)

## Viewport Composition

- Hor+ vs. Vert- field-of-view aspect scaling
- Ultrawide safe-framing and HUD anchor margins
- Split-screen viewport layouts (horizontal, vertical, quad)
- Dynamic merge-and-split co-op camera boundaries
- Picture-in-picture / PiP secondary render viewports
- Rule-of-thirds and golden-ratio gameplay composition (both are habits; that the golden ratio is specially beautiful is a popular claim, not proven)
- Gate fit (the rule that fits a camera's film shape to a window of another shape)
- View offset / off-center view (one part of a larger imagined picture is shown without turning or moving the camera)
