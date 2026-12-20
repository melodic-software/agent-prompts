# Interaction, Motion, and UI States Vocabulary

Read when designing, building, or polishing interactive components, animations, gestures, perceived responsiveness, overlays, or async and interactive UI states.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Interaction Foundations and Feedback](#interaction-foundations-and-feedback)
- [Perceived Responsiveness and Async Feel](#perceived-responsiveness-and-async-feel)
- [Motion Physics and Micro-Interaction Craft](#motion-physics-and-micro-interaction-craft)
- [Pointer, Touch, and Overlay Ergonomics](#pointer-touch-and-overlay-ergonomics)
- [Complete UI State Matrix](#complete-ui-state-matrix)

## Interaction Foundations and Feedback

- **Execution and evaluation:** Affordances, signifiers, eliminating false affordances and hidden affordances, bridging the Gulf of Execution (making possible actions obvious) and Gulf of Evaluation (making resulting system state legible), discoverability, natural mapping, constraints (physical, logical, semantic, cultural), coherent system image.
- **Continuous feedback loops:** Immediate system-status feedback, feedforward (previewing outcomes before commitment), direct manipulation with continuous visual tracking, non-destructive undo/redo recovery over blocking confirmation interruptions.

## Perceived Responsiveness and Async Feel

- **Latency thresholds:** Perceived latency tiers (<100ms instant direct manipulation, 100–300ms smooth UI transition, 300–1000ms visible busy state, >1000ms explicit progress, cancellation, or backgrounding), Doherty threshold (<400ms sustaining interactive flow), anti-flash loader delay (suppressing spinners on fast <150–200ms responses to avoid visual flicker).
- **Optimistic and progressive patterns:** Optimistic UI with deterministic rollback on conflict or failure, layout-matched skeleton screens and placeholders, stale-while-revalidate refresh semantics, debounce vs. throttle, intent-based prefetching, graceful degradation, progressive enhancement.

## Motion Physics and Micro-Interaction Craft

- **Functional motion and physics:** Functional animation (communicating spatial relationships, hierarchy, and causality rather than decoration), spring physics (stiffness, damping, mass, velocity preservation / momentum inheritance) vs. asymmetric easing curves (custom ease-out entering, faster ease-in exiting), interruptible and retargetable animations preserving mid-flight velocity.
- **Spatial continuity and polish:** Origin-aware transitions (pop-in and scale-in anchored to the invoking trigger), anticipation, follow-through, and restrained overshoot, shared-element transitions and FLIP layout projection, choreography and tight stagger, rubber-banding and boundary resistance / over-scroll elasticity, scroll-linked vs. time-triggered motion, composited transform/opacity properties over layout-thrashing properties, duration restraint on high-frequency actions, tactile press feedback, reduced-motion equivalents (cross-fade or instant state change).

## Pointer, Touch, and Overlay Ergonomics

- **Targeting and gestures:** Hit-target sizing and touch vs. pointer parity, hit slop (invisible interactive target expansion beyond visual bounds), pointer-intent prediction cone / safe triangle for nested hover menus, gesture activation thresholds and axis lock-in (distinguishing scroll from swipe or drag), pointer-cancellation on release, drag-and-drop ghosting with explicit drop-zone and insertion signifiers.
- **Containment and overlays:** Modal dialog vs. non-modal sheet/drawer vs. popover vs. tooltip vs. inline disclosure selection by task interruption weight, consistent dismissal parity (escape key, backdrop click when non-destructive, explicit close control), non-blocking toast/banner stacking without obscuring active controls.

## Complete UI State Matrix

- **Interactive states:** Default/resting, hover, focus / focus-visible / focus-within, active/pressed, selected/checked/current, indeterminate/mixed (partial multi-selection), disabled vs. read-only vs. permission-gated (surfacing the reason when non-obvious).
- **Data and lifecycle states:** Unsaved/dirty and actively saving, loading/pending/optimistic, empty/zero-data (first-time onboarding vs. zero search or filter results), partial/truncated (with full-value reveal), error/validation/degraded, offline/disconnected, and stale/revalidating states.
