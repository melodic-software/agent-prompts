# 2D Animation

## Frame-by-Frame Cel Craft

- Key drawings (the main poses that tell the story of the movement)
- Line of action (primary dynamic C- or S-curve gesture thrust anchoring pose energy and clarity)
- Solid drawing (even a flat-looking figure is planned as a form with volume, weight, and balance, so that it still holds together when it turns)
- Breakdown drawings (passing poses and arc inflection)
- In-between drawings and spacing charts (visual ease-in / ease-out tick marks)
- Exposure sheets / X-sheets and frame dopesheets
- Onion skinning (ghosted previous and next frame references)
- Registration in animation / peg registration (every drawing or sprite frame is lined up on the same pins, marks, or origin point; a slip shows as jitter)
- Animating on ones, twos, and threes (each drawing stays for one, two, or three of the usual 24 frames a second; twos halve the work and suit most motion; fast moves need ones)
- Moving hold vs. frozen pose (a held pose keeps drifting slightly, with small breaths and eye movement, vs. stopping fully, which looks lifeless in 3D)
- Line boil (deliberate frame-to-frame hand-inked wobble)
- Dry-brush speed multiples and motion-arc stretch frames
- One-to-two frame monochrome impact flashes (high-contrast hit bursts)
- Rotoscoping (tracing drawings over filmed movement, frame by frame, for lifelike motion)
- Drawing over a 3D reference (a vehicle or machine that is hard to draw as it turns is modeled first, then traced frame by frame, so that its perspective holds)
- Hybrid animation / 2D-3D integration (rigid things that turn, such as vehicles, are 3D models shaded to look drawn, while expressive characters stay hand-drawn)
- Limited animation economy (held bodies with animated mouth and eye overlays)
- Pencil mileage (the number of lines in a design; all are redrawn in every new drawing, so each line that is not needed adds work throughout)
- Silhouette-first rough-pass blocking before cleanup and ink
- Clean-up line-weight consistency and cel color-fill separation
- Extreme: farthest point of a movement vs. any key pose (strictly the drawing at that point, but many use the wider sense, so ask which is meant)
- Mixed ones and twos / frame-rate modulation (ones, twos, threes, and holds inside one motion; the second name is a critic's)
- Apparent motion (the brain sees movement in a row of still pictures; "persistence of vision" is the popular but disproved explanation)
- Flicker fusion threshold (light flashing faster than about 50 to 60 times a second, more if bright, looks steady; swapping two pictures each frame at 60 fps gives 30)
- Smoothness threshold vs. strobing (lowest poses per second still looking smooth, rising with speed, vs. a shape no longer overlapping its prior frame so separate images show)
- Strobing on twos against a pan (a figure held two frames slips and jitters while the background moves every frame; put it on ones or, if it stands still, pan it too)
- Line test / pencil test (plain drawings played at speed to judge movement before color)
- Full animation (whole figures redrawn often, with little reuse; the name states an amount, not a quality)

## 2D Puppet Rigging

- 2D skeletal cutout puppet hierarchies (layered limb parts)
- Cutout animation (flat pieces from drawings or sliced photos are moved, turned, and scaled; for a brief transformation, test this before building a 3D model)
- Slot-attachment swapping (weapons, hands, facial expressions)
- Cosmetic skin packs sharing one canonical 2D rig topology
- 2D free-form deformation / FFD mesh cages
- Mesh warp vs. puppet warp (a flat picture is bent by a grid laid over it vs. by a few pins that move one part while others hold; neither can show a side never drawn)
- Weighted 2D bone-to-mesh skinning for organic limb bends
- Keyed draw-order swaps (limbs crossing front-to-back dynamically)
- 2.5D layered head-turn and body-turn parallax rigging
- Hybrid skeletal animation with frame-swapped hand-drawn flourishes
- 2D clipping masks inside puppet hierarchies (eye whites, visor glints)
- Two-bone 2D limb pinning and ground-contact helpers
- Path-constrained 2D chain ribbons (tails, serpents, whips)
- Stepped vs. Bezier bone-curve interpolation for cutout rigs

## Sprite Sheet Production

- 2-way, 4-way, and 8-way directional locomotion cycles
- Asymmetric directional redraw vs. horizontal sprite mirroring
- Pre-rendered 3D-to-2D turntable sprite baking (fixed angle steps)
- Digitized sprites (filmed or photographed actors cut out, shrunk, and reduced to a palette)
- Claymation and other stop-motion sprites (clay, paper, or wood models photographed pose by pose)
- Digitized hand-drawn animation (animators' drawings scanned, colored on a computer, compressed, and touched up as game frames)
- Frame-indexed hitbox, hurtbox, and anchor-socket metadata
- Per-frame variable display durations (millisecond and tick tables)
- Synchronized diffuse, normal, emission, and palette-mask sheet parity
- Tightly trimmed per-frame pivot offsets and bounding-box metadata
- Layered modular paper-doll sprite sheets (body, armor, hair sync)
- Loop-point tagging (intro, sustain loop, outro segments)
- Frame-event triggers (footstep dust, audio cues, projectile spawns)
- Deterministic frame-step quantization for fixed-tick gameplay sync

## Dynamic 2D Playback

- Flipbook frame accumulators and sub-frame remainder carryover
- Transition bridge frames (turn-around, landing, and crouch entries)
- Multi-speed playback scaling tied to locomotion velocity
- 2D Verlet-integrated cape, scarf, and hair-ribbon chains
- Procedural spring-offset 2D attachments (ear bounce, weapon sway)
- Ghosted afterimage trails and dash-echo sprite ring buffers
- Pixel-snapped integer bone transforms vs. smooth sub-pixel rigging
- Additive 2D breathing and hit-recoil bone overlays
- Masked upper-body aiming over lower-body 2D walk cycles
- Frame-hold hitstop synchronization across layered puppet parts
- Lip-sync mouth-shape sprite-sheet swaps
- Procedural eye-blink and idle-fidget timer overlays
- Ping-pong loop (a motion played forward, then backward, again and again)

## Headless Sprite Build Pipelines

- Headless CLI batch sprite-sheet and texture-atlas compilation
- Alpha-bounds auto-trimming with preserved source-canvas origin offsets
- Convex-hull silhouette polygon fitting for tight cutout sprite geometry
- Palette-locked downsampling and dithering for crisp multi-resolution sprites
- Deterministic JSON and binary atlas-pivot-hitbox manifest emission
