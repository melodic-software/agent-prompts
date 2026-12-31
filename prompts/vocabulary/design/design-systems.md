# Design Systems

## Token Architecture

- Three-tier token hierarchy (global/primitive → semantic/alias → component)
- W3C DTCG 2025.10 token specification (Format, Color, and Resolver modules for typed JSON interchange)
- Composite design tokens (typed multi-property bundles for typography, shadow, border, gradient, and transition)
- Token resolution order and contextual modifiers (DTCG Resolver sets, modifiers, contexts, and deterministic merge precedence)
- Token naming taxonomy and schema validation (machine-enforced segment structure and `$deprecated` propagation)
- Strict consumption boundary (semantic/component tokens over raw primitives)
- Orthogonal multi-axis theming (combining polarity, brand, contrast, and density modifiers without combinatorial duplication)
- Inverted sub-theming zones (isolated dark-on-light or brand-surface scopes inheriting semantic tokens)
- Runtime vs. build-time token binding (dynamic CSS custom properties and `light-dark()` switching vs. static compiled platform artifacts)
- Derived token generation (computing state, tint, and contrast-paired foreground tokens from perceptual base ramps)
- Unified foundation scales (color, type, space, radius, elevation, motion)
- Single-source multi-platform token distribution

## Component Architecture

- Component vs. pattern (one reusable element, such as a button, vs. a reusable combination that solves a common task, such as logging in)
- Multi-tier component taxonomy (foundations → headless/styled primitives → domain recipes and product sub-systems)
- Atomic Design hierarchy (atoms, molecules, organisms, templates, pages)
- Component anatomy specification (explicit named structural parts and sub-elements aligned with WAI-ARIA patterns)
- Headless behavior primitives (decoupled state, keyboard, and semantics)
- Compound component composition
- Slot-based composition (over prop explosion)
- Polymorphic element rendering vs. child-element slot merging (avoiding wrapper-node bloat)
- Controlled vs. uncontrolled state contracts
- Prop API minimalism and discriminated state contracts (eliminating impossible boolean flag combinations)
- Orthogonal variant matrices (size, intent, emphasis, state)
- Accessible-by-default primitive encapsulation (baked-in ARIA contracts, focus-ring tokens, and minimum hit targets)
- Top-layer overlay isolation (native browser top layer via `<dialog>`, `popover`, and CSS anchor positioning over brittle `z-index` portals)
- Radio group (a set of buttons of which at most one is on; the name for assistive technology, whatever the buttons look like)
- Controlled encapsulation styling hooks (CSS Shadow Parts `::part()`, Custom States `:state()`, and `@scope` lower-bound donut scoping)
- Form-associated custom control contracts (native form participation, validation state, and reset hooks via `ElementInternals`)
- Logical-property component encapsulation (inline/block CSS logical properties for zero-override RTL/writing-mode parity)
- Deliberate style-override escape hatches vs. consistency guardrails
- Interactive component documentation specs (live variant sandboxes, anatomy callouts, and usage guardrails)

## System Governance

- Design system vs. component library (shared decisions, foundations, and guidance plus the parts vs. only the reusable parts)
- Governance topology models (centralized core team vs. federated contributor guild vs. hybrid core-plus-federated)
- Multi-brand and white-label token isolation (separating brand-mutable surface tokens from structurally invariant layout and accessibility tokens)
- Design-to-code parity contracts (1:1 naming, variant APIs, and token bindings across design libraries and code)
- Automated token and component drift auditing
- Automated design-system linting (CI static checks rejecting raw color/spacing literals, deprecated tokens, and unapproved imports)
- Contribution workflows and RFC review
- Component maturity lifecycle stages (experimental → beta → stable → deprecated → removed with exit gates)
- Visual and API semantic versioning (distinguishing breaking contract/token changes from visual refinements, with side-by-side major coexistence)
- Deprecation lifecycles with migration guides and automated codemods
- Incremental strangler-fig brownfield adoption (coexisting legacy and system UI via scoped styles and cascade layers)
- Governed escape-hatch auditing (tracking approved overrides over silent forks)
- Instance detachment and adoption telemetry (measuring system coverage, detached design instances, and inline override density)
