# Motion

## Functional Choreography

- Functional animation (spatial continuity, causality, hierarchy)
- Motion graphics / motion design (animated titles, logos, and shapes that tell a story or link scenes; brief them by what the viewer must learn)
- Productive vs. expressive motion registers (calibrating kinetic energy to task frequency and tone)
- Micro-interaction anatomy (trigger, rules, feedback, loops and modes)
- Frequency-gated motion (less animation on high-frequency actions)
- Standard duration scale
- Choreography and tight stagger (linked items start a small, set delay apart, so a chain reads as a sequence with a direction; tune the gap in milliseconds)
- Matched easing (two things that must move as one need the same start, duration, and easing curve, or their speeds differ and they part midway)
- Choreography staging (parent-before-child reveal and exit-before-enter sequencing)
- Asymmetric enter/exit duration
- Focal guidance
- Object permanence

## Motion Dynamics

- Spring physics (stiffness, damping, mass; perceptual duration and bounce)
- Damping ratio (underdamped, critically damped, overdamped)
- Spatial vs. effect motion curves (underdamped springs for movement vs. zero-overshoot damping for opacity and color)
- Velocity preservation and momentum inheritance
- Velocity projection and detent snapping (predicting gesture landing target from release velocity and friction decay)
- Interruptible and retargetable transitions
- Asymmetric easing curves (ease-out enter, ease-in exit, ease-in-out move)
- Piecewise-linear easing curves (declarative multi-stop curves approximating springs and bounces)
- Linear curves (continuous scrubbing, gesture progress, constant-speed loops, simple dissolves)
- Seamless loop / perfect loop (all that moves, random wobble included, completes whole cycles; the last frame leads into the first without repeating it)
- Loop point (the frame where a repeat jumps back to its start; hide it inside a movement or behind a passing object, with place and speed matching)
- Loop variation (on some passes a small detail or the length of a pause changes, so a short cycle feels less mechanical and rewards a second look)

## Spatial Transitions

- Origin-aware transitions (anchored to invoking trigger)
- Container transform (morphing an invoking card or trigger into its expanded surface)
- Shared-element transitions
- Shared-axis transitions (coordinated directional travel along X, Y, or Z hierarchy axes)
- Fade-through transitions (sequential opacity swap with subtle scale between unrelated views)
- Same-document and cross-document view transitions (morphing and crossfading across state and route changes)
- Discrete entry/exit transitions (`@starting-style` interpolation across mount, unmount, and top-layer overlays)
- Intrinsic-size interpolation (animating to content-sized auto bounds without fixed lengths)
- FLIP layout projection (First, Last, Invert, Play)
- Motion paths and curved trajectories (arcing diagonal travel over rigid linear vectors)
- Directional masking and clip-path reveals (revealing content through moving bounds without inner layout shift)
- Trim path / line-drawing animation (only the stretch of a path between a start and an end mark shows; moving a mark makes a line or tube draw itself in place)
- Anticipation, follow-through, and restrained overshoot
- Value-change transitions (rolling tabular digits, cross-fading counters, restrained increment pulse)
- Rubber-banding and boundary resistance (overscroll elasticity)
- Tactile press feedback (scale on tap)
- Scroll-triggered vs. scroll-driven animation (passing a point starts a normal timed animation vs. the scroll position itself moves it)
- Scroll-progress vs. view-progress timelines (container scroll offset vs. element viewport entry, cover, and exit ranges)
- Restrained parallax
- Scrollytelling (a story or chart changes step by step as the reader scrolls; plan the small-screen version from the start)
- Scrolljacking / scroll hijacking (the page changes the speed or direction of scrolling; it can disorient, so it needs a strong reason)

## Small Animations

- Pulse vs. breathe (only the opacity rises and falls vs. opacity and size together; both say that something is still going on)
- Bounce vs. wiggle (one springy hop says that an action happened or is due vs. a move to and fro points at something easily missed)
- Shimmer (a band of light crosses gray placeholder shapes while content loads)
- Ripple in interfaces (a see-through layer spreads over a control on press; it belongs to the look of Material Design)
- Marquee / ticker (text or logos run sideways without end; give a way to pause it; not the marquee that selects objects)

## Compositing Performance

- Compositor-accelerated properties (transform, opacity; conditional clip-path and filter)
- Avoiding layout-triggering geometry animation (width, height, top, left)
- Frame-rate-independent pacing (60/120Hz+ VRR consistency within 16.6ms/8.3ms budgets)

## Motion Safety

- Reduced-motion equivalents (crossfade or instant state change)
- Vestibular and flash-trigger avoidance (large-scale zoom, spin, and parallax; for every user, keep flashes at <=3/s or below the flash threshold)
