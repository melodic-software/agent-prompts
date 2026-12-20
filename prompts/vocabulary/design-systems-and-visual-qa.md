# Design Systems and Visual QA Vocabulary

Read when architecting design tokens, shared UI component libraries, multi-axis theming, brownfield system migrations, or deterministic visual regression and UI polish QA.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Token and Theming Architecture](#token-and-theming-architecture)
- [Component API and Composition Architecture](#component-api-and-composition-architecture)
- [Governance and Brownfield Evolution](#governance-and-brownfield-evolution)
- [Visual QA and Stress Verification](#visual-qa-and-stress-verification)

## Token and Theming Architecture

- **Three-tier token hierarchy:** Global/primitive tokens (context-free raw palette, scale, and motion values) -> semantic/alias tokens (intent-bearing roles mapped via aliases) -> component tokens (narrowly scoped overrides when a specific component diverges from global semantics), following vendor-neutral token format specifications (DTCG).
- **Theming and consumption boundaries:** Strict consumption boundary (components consume semantic or component tokens rather than raw primitives), multi-axis theming (light/dark polarity, brand, high-contrast/forced colors, density modes), unified elevation, spacing, typography, radius, motion, and z-index token scales, single-source multi-platform token distribution.

## Component API and Composition Architecture

- **Composition primitives:** Atomic Design hierarchy (atoms, molecules, organisms, templates, pages), headless behavior primitives (decoupling state machines, keyboard navigation, and accessibility semantics from visual styling), compound component patterns, slot-based composition over prop explosion, polymorphic element delegation.
- **Contracts and ergonomics:** Controlled vs. uncontrolled state contracts, explicit orthogonal variant matrices (size × intent × emphasis × state making illegal combinations unrepresentable), encapsulated focus rings and hit-target expansion, portal and stacking-context isolation for overlays, deliberate style-override escape hatches vs. consistency guardrails.

## Governance and Brownfield Evolution

- **Parity and lifecycle:** Design-to-code parity and single source of truth, automated token and component drift auditing, clear contribution and RFC review paths, semantic versioning, deprecation lifecycles with migration guides and automated codemods.
- **Brownfield adoption:** Incremental strangler-fig adoption (coexisting token layers and gradual screen-by-screen replacement), explicit escape-hatch tracking rather than silent forks, adoption and override telemetry to guide system investments.

## Visual QA and Stress Verification

- **Deterministic capture craft:** Reference matching against approved visual targets, deterministic visual regression testing (animations paused, fonts, clocks, and dynamic data pinned), cross-matrix captures (viewports × themes × density × forced colors × RTL × 200% zoom), A/B visual diff captures, blind visual review.
- **Stress fixtures and polish:** Extreme-data stress fixtures (empty/zero, single item, max density, ultra-long unbroken strings, CJK/RTL scripts, missing or broken media, slow network states), sub-pixel alignment, border/radius consistency, and dedicated polish passes.
