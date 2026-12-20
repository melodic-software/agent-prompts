# UX, UI, and Visual Craft Vocabulary

Read when designing, building, reviewing, or auditing user interfaces, visual craft, interaction feel, motion, UX flows, accessibility, or design systems.

Use these terms as precision conceptual hooks—apply only what fits the surface and task. Treat any existing repository or organization design system (tokens, components, spacing, typography, motion, accessibility standards) as authoritative first; use this vocabulary to elevate craft within that system rather than overriding established brand or design-system rules silently.

## Contents

- [Visual Hierarchy, Composition, and Typography](#visual-hierarchy-composition-and-typography)
- [Layout, Responsive Architecture, and Surfaces](#layout-responsive-architecture-and-surfaces)
- [Interaction Feel, Feedback, and Motion](#interaction-feel-feedback-and-motion)
- [Cognitive Laws, Flows, and Information Architecture](#cognitive-laws-flows-and-information-architecture)
- [Accessibility, Internationalization, and Ethics](#accessibility-internationalization-and-ethics)
- [Design Systems, Craft Governance, and Visual QA](#design-systems-craft-governance-and-visual-qa)

## Visual Hierarchy, Composition, and Typography

- **Gestalt perception and hierarchy:** Visual hierarchy, primary focal point and entry point, figure-ground separation, Gestalt principles (proximity, similarity, closure, continuity / good continuation, common fate, common region, Prägnanz / law of simplicity), visual weight, signal-to-noise ratio (SNR), scanning patterns (F-pattern, Z-pattern, layer-cake pattern).
- **Spatial rhythm and balance:** Macro vs. micro whitespace (negative space), optical vs. mathematical alignment, baseline grid, vertical rhythm and spatial cadence, symmetrical / asymmetrical / radial balance, Rule of Thirds and Golden Ratio proportions, concentric corner radii, hairline borders vs. shadows, surface elevation and depth layering.
- **Typography:** Typographic hierarchy, modular type scale, measure (45–75 char body line length), leading (line height), tracking and kerning, legibility (x-height, open counters, distinct `I`/`l`/`1` and `0`/`O`) vs. readability, tabular vs. proportional numerals (`tabular-nums`), hanging punctuation, truncation/wrapping/overflow resilience, orphans/widows/hyphenation, legibility at viewing distance.
- **Color and iconography:** Color harmony, 60-30-10 proportional distribution, semantic color roles (primary/accent, neutral/surface, status/feedback), value/saturation/luminance contrast, avoiding simultaneous contrast and chromatic vibration, perceptual color spaces, light/dark/system polarity, native control color-scheme parity, icon optical sizing and stroke-weight consistency.

## Layout, Responsive Architecture, and Surfaces

- **Structural layout:** Column, modular, manuscript, and hierarchical grids; fluid sizing, intrinsic sizing, container queries, aspect-ratio reservation, zero cumulative layout shift (CLS), sticky vs. fixed positioning, stacking contexts and z-index scales, scroll containment and overscroll chaining, safe areas and viewport insets.
- **Adaptation and patterns:** Responsive breakpoints, mobile-first vs. desktop-dense ergonomics, compact vs. comfortable density modes, master-detail / split-pane layouts, responsive tables and horizontal-overflow containment, modal vs. drawer vs. popover vs. inline disclosure, hit-target sizing and touch vs. pointer parity.

## Interaction Feel, Feedback, and Motion

- **Affordances and feedback:** Affordance, signifiers, eliminating false affordances and hidden affordances, immediate system-status feedback loops, feedforward (previewing outcomes before commitment), direct manipulation with continuous visual feedback.
- **Perceived responsiveness:** Perceived latency, responsiveness thresholds (<100ms instant direct manipulation, 100–300ms UI transitions, 300–1000ms busy indicator, >1000ms explicit progress or backgrounding), Doherty threshold (<400ms), optimistic UI, skeleton screens and placeholders, debounce vs. throttle, prefetching, loading masking, graceful degradation, progressive enhancement.
- **Motion and micro-interactions:** Functional animation (explaining spatial relationships and causality), spring physics vs. easing curves (ease-out entering, ease-in exiting), anticipation, follow-through, overshoot, spatial continuity and shared-element transitions, choreography and stagger, interruptible animations, animation cancelling, feedback layering (visual + audio + haptic where platform-appropriate), reduced-motion equivalents.

## Cognitive Laws, Flows, and Information Architecture

- **HCI laws and cognitive psychology:** Fitts's law, Hick's law, Jakob's law, Miller's law and chunking, Tesler's law (conservation of complexity—absorb complexity in the system), Postel's law (liberal input, conservative output), Peak-End rule, Zeigarnik effect, Von Restorff (isolation) effect, Serial Position effect (primacy and recency), Aesthetic-Usability effect, Parkinson's law, Cognitive Load theory (intrinsic, extraneous, germane), mental model vs. conceptual model, recognition over recall, progressive disclosure, choice architecture and smart defaults, banner blindness and habituation.
- **Information architecture and navigation:** Ontology, taxonomy, and choreography; wayfinding (where am I, where have I been, where can I go, how do I get back), breadcrumbs, persistent landmarks, information scent, flat vs. deep hierarchies, search (autocomplete, typo tolerance) and faceted navigation with live counts, golden path, onboarding / FTUE and activation, teach by doing, contextual prompts, keyboard-first shortcuts and command palettes.
- **Complete UI state matrix:** Default/resting, hover, focus/focus-visible, active/pressed, selected/checked/current, disabled/read-only (with reason when non-obvious), loading/pending/optimistic, empty/zero-data (first-time setup vs. zero search results), partial/truncated, error/validation/degraded, offline, and stale/revalidating states.
- **Friction, errors, and copy:** Bad friction vs. good (intentional) friction for irreversible actions, Poka-Yoke (error proofing), slips (mitigate with undo/redo) vs. mistakes (mitigate with guidance/previews), constructive 3-part error messages (what failed, why, exact recovery action), preserving user input on failure, inline vs. submit validation, UX writing / microcopy clarity and voice/tone consistency.

## Accessibility, Internationalization, and Ethics

- **POUR accessibility:** Perceivable (text alternatives, color-independent non-color encodings, WCAG AA/AAA luminance contrast, 200%–400% reflow/zoom without clipping), Operable (full keyboard operability with zero traps, logical focus order, focus trapping and restoration on dialogs/menus, roving tabindex, skip links, touch/pointer spacing and pointer-cancellation on release, `prefers-reduced-motion` vestibular safety, `prefers-contrast` and forced-colors), Understandable (predictable context changes—never navigating on focus alone), Robust (semantic native HTML/controls first, strict heading hierarchy, programmatic name/role/value/state and ARIA live regions).
- **Internationalization (i18n / l10n):** Right-to-left (RTL) logical layout mirroring, 30–50% text-expansion headroom, locale-aware date/time/currency/number/name formatting, pluralization rules, collation, timezone clarity, captions/subtitles/remapping where applicable.
- **Ethical design (zero deceptive patterns):** Reject dark patterns—roach motel (easy signup, hidden exit), confirm-shaming, sneak-into-basket / hidden costs, forced continuity, and visual misdirection.

## Design Systems, Craft Governance, and Visual QA

- **System architecture:** Design tokens (global/primitive, semantic/alias, component tiers), Atomic Design hierarchy (atoms, molecules, organisms, templates, pages), headless behavior primitives, slot-based composition, controlled vs. uncontrolled state contracts, explicit variant matrices, design-to-code parity and deprecation lifecycles.
- **Verification craft:** Reference matching, visual regression testing, cross-viewport and cross-theme captures, A/B visual captures, blind visual review, empty/overflow/long-string stress fixtures, look development and polish passes.
