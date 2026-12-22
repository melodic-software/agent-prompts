# Design Systems

## Token and Theming Architecture

- Three-tier token hierarchy (global/primitive → semantic/alias → component)
- Vendor-neutral token interchange specification (DTCG)
- Strict consumption boundary (semantic/component tokens over raw primitives)
- Multi-axis theming (polarity, brand, high-contrast/forced-colors, density)
- Inverted sub-theming zones (isolated dark-on-light or brand-surface scopes inheriting semantic tokens)
- Unified foundation scales (color, type, space, radius, elevation, motion)
- Single-source multi-platform token distribution

## Component Composition and Contracts

- Atomic Design hierarchy (atoms, molecules, organisms, templates, pages)
- Headless behavior primitives (decoupled state, keyboard, and semantics)
- Compound component composition
- Slot-based composition (over prop explosion)
- Polymorphic element delegation
- Controlled vs. uncontrolled state contracts
- Orthogonal variant matrices (size, intent, emphasis, state)
- Encapsulated focus rings and hit-target expansion
- Overlay portal and stacking-context isolation
- Deliberate style-override escape hatches vs. consistency guardrails

## Iconography Primitives

- Icon optical sizing
- Keyline grid (square, circle, portrait, landscape optical normalization)
- Live area vs. trim area
- Pixel-grid alignment
- Stroke-weight, corner, and cap consistency across families
- Filled vs. outlined state pairing
- Metaphor recognizability and icon-plus-label pairing

## Governance and Brownfield Evolution

- Design-to-code parity and single source of truth
- Automated token and component drift auditing
- Contribution workflows and RFC review
- Semantic versioning and changelog discipline
- Deprecation lifecycles with migration guides and automated codemods
- Incremental strangler-fig brownfield adoption
- Explicit escape-hatch tracking (over silent forks)
- Adoption and override telemetry
