# 2D Animation

## Frame-by-Frame Cel and Hand-Drawn Craft

- Key drawings (storytelling extremes)
- Line of action (primary gesture curve driving pose clarity)
- Breakdown drawings (passing poses and arc inflection)
- In-between drawings and spacing charts (visual ease-in / ease-out tick marks)
- Exposure sheets (X-sheets) and frame dopesheets
- Onion skinning (ghosted previous and next frame references)
- Animating on ones, twos, and threes (stepped exposure cadence)
- Moving holds (micro-drift preventing dead freezes)
- Line boil (deliberate frame-to-frame hand-inked wobble)
- Dry-brush speed multiples and motion-arc stretch frames
- One-to-two frame monochrome impact flashes (high-contrast hit bursts)
- Rotoscoping (tracing drawings over filmed movement, frame by frame, for lifelike motion)
- Limited animation economy (held bodies with animated mouth and eye overlays)
- Silhouette-first rough-pass blocking before cleanup and ink
- Clean-up line-weight consistency and cel color-fill separation
- Extreme (the drawing where a movement reaches its farthest point; many call any key pose that, so ask which is meant)
- Mixed ones and twos / frame-rate modulation (ones, twos, threes, and holds inside one motion; the second name is a critic's)
- Apparent motion (the brain sees movement in a row of still pictures; "persistence of vision" is the popular but disproved explanation)
- Smoothness threshold vs. strobing (the lowest number of poses a second that still looks smooth, higher for faster movement, vs. a shape that no longer overlaps its last position, so separate images show)
- Line test / pencil test (plain drawings played at speed to judge movement before color)
- Full animation (whole figures redrawn often, with little reuse; the name states an amount, not a quality)

## 2D Puppet, Cutout, and Mesh Rigging

- 2D skeletal cutout puppet hierarchies (layered limb parts)
- Slot-attachment swapping (weapons, hands, facial expressions)
- Cosmetic skin packs sharing one canonical 2D rig topology
- 2D free-form deformation (FFD) mesh cages
- Weighted 2D bone-to-mesh skinning for organic limb bends
- Keyed draw-order swaps (limbs crossing front-to-back dynamically)
- 2.5D layered head-turn and body-turn parallax rigging
- Hybrid skeletal animation with frame-swapped hand-drawn flourishes
- 2D clipping masks inside puppet hierarchies (eye whites, visor glints)
- Two-bone 2D limb pinning and ground-contact helpers
- Path-constrained 2D chain ribbons (tails, serpents, whips)
- Stepped vs. Bezier bone-curve interpolation for cutout rigs

## Directional Sheets, Baking, and Metadata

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

## Playback, Transitions, and Dynamic 2D Motion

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
