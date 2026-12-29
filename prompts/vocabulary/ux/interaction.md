# Interaction

## Interaction Foundations

- Affordance vs. signifier (user–object action possibility vs. perceivable visual, auditory, tactile, or programmatic cue)
- Perceptible, hidden, false, and anti-affordances
- Gulf of Execution (how do I do it?)
- Gulf of Evaluation (did it work, and what is happening now?)
- Semantic vs. articulatory distance (intent-to-meaning gap vs. physical-form-to-meaning gap)
- Discoverability
- Natural mapping
- Constraints (physical, logical, semantic, cultural)
- Coherent system image

## Direct Manipulation

- Action-reaction feedback loop (immediate input receipt)
- Feedforward (outcome preview before commitment)
- What-if preview / subjunctive interface (several possible results are set up, seen, and adjusted side by side)
- Direct manipulation with continuous visual tracking
- Control-display gain (how far a thing on screen moves per hand movement; one-to-one feels direct, higher reaches farther, lower gives finer control)
- Inline editing (click-to-edit with explicit commit and Escape revert)
- Drag-to-scrub numeric controls (continuous value adjustment with modifier precision)
- Spatial snapping and alignment guides (magnetic detents during direct manipulation)
- Contextual selection toolbar (floating action bar anchored to active selection)
- Command-stack undo/redo (transactional grouping, reversible direct manipulation)
- Mode vs. modeless interaction
- Quasi-modes (spring-loaded controls)
- Spatial stability (no control shift under pointer)
- Keyboard-first shortcuts and command palettes
- Haptic confirmation (discrete selection, impact, and notification pulses)
- Switch vs. checkbox semantics (immediate apply vs. deferred submit)

## Perceived Responsiveness

- Response-time perception limits (~0.1s instant, ~1s uninterrupted flow, ~10s attention limit)
- Doherty threshold (<400ms)
- Anti-flash loader timing (200–300ms show delay, minimum display hold)
- Layout-matched skeleton screens and placeholders
- Determinate vs. indeterminate progress indicators
- Input cadence control (leading-edge vs. trailing-edge debounce and throttle)

## Pointer Ergonomics

- Multimodal hybrid input switching without hover traps (touch, mouse, stylus, keyboard; `pointer: coarse` and `hover: none` adaptation)
- Hit slop and inter-target spacing (invisible target expansion, coarse-pointer separation)
- Pointer-intent prediction cone (safe triangle)
- Hover intent delay
- Tooltip warmup, skip-delay, and cooldown windows (group scan fluidity; instant on keyboard focus)
- State-boundary hysteresis (anti-flicker thresholds)
- Gesture activation thresholds and disambiguation
- Touch-action arbitration (declaring pan vs. custom gesture ownership to remove gesture delay)
- Axis lock-in (scroll vs. swipe vs. drag)
- Edge-swipe conflict avoidance
- Pointer capture during drag
- Inertial scrolling
- Scroll chaining containment (preventing inner scroll bleed via `overscroll-behavior`)
- Scroll-snap detents (mandatory vs. proximity resting alignment)
- Pull-to-refresh resistance thresholds and accidental-trigger guards
- Drag-and-drop ghosting, drop-zone, and insertion signifiers
- Edge auto-scroll during drag (velocity-scaled panning near container bounds)
- Drag abort and snap-back cancellation (Escape or outside-zone drop reversal)
- Multi-selection mechanics (toggle, range, marquee)

## Overlay Containment

- Modal dialog vs. non-modal sheet or drawer (including bottom-sheet detents)
- Popover vs. tooltip vs. inline disclosure
- Context menus (secondary click or long press)
- Interruption-weight overlay selection
- Light dismiss semantics (popover auto, manual, and hint dismissal tiers)
- Viewport-aware anchor positioning (collision flip, shift, overflow containment)
- Dismissal parity (escape key, non-destructive backdrop click, explicit close)
- Non-blocking toast, snackbar, and banner stacking
- Toast timing safety (pause on hover or focus; persistent banners for critical or actionable notices)
