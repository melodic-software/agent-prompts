## Parameters

- `SCOPE`: `current-repository` (explicit UI screens, components, design artifacts, APIs, CLIs, docs, or repository paths)
- `DOMAINS`: `all` (`all` | `visual-ui` | `ux-a11y` | `ui-ux-a11y` | `dx-api`)
- `DESIGN_SYSTEM`: `respect-existing` (`respect-existing` | `greenfield` — `respect-existing` treats any repository/organization design system as authoritative first; `greenfield` proposes a coherent system from first principles)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Perform an evidence-based, impact-ranked, platform-agnostic Design, UI, UX, Accessibility, and Developer Experience (DX) audit of `SCOPE` covering the selected `DOMAINS`, honoring `DESIGN_SYSTEM` (when `respect-existing`, audit within and enforce the repository's existing design tokens, components, and conventions rather than inventing conflicting styles).

Inspect actual code, rendered UI (when runnable), APIs, CLIs, and docs directly—never guess from filenames or summaries. Evaluate every applicable area below:

1. **Foundational visual and graphic design (`visual-ui`, `ui-ux-a11y`, `all`):**
   - Gestalt perception (proximity, similarity, closure, continuity, figure-ground, common fate, common region, Prägnanz), primary focal point, scanning patterns (F/Z/layer-cake), visual weight, and signal-to-noise ratio.
   - Grid systems, spatial rhythm, macro vs. micro whitespace, optical vs. mathematical alignment, visual balance, aspect ratio/containment, and zero cumulative layout shift.
   - Typographic hierarchy, modular scale, measure (45–75 chars body), leading, tracking/kerning, legibility vs. readability, tabular numerals for aligned columns, and truncation/wrapping/overflow resilience.
   - Semantic color roles, luminance/value contrast, dark/light/system polarity, avoiding chromatic vibration, and clear surface elevation/depth.

2. **UI architecture, interaction, and motion (`visual-ui`, `ui-ux-a11y`, `all`):**
   - Affordances, signifiers (eliminating false and hidden affordances), immediate feedback loops, feedforward, and direct manipulation.
   - Complete interactive/data state matrix: default, hover, focus-visible, active/pressed, selected/current, disabled/read-only (with reason when non-obvious), loading/pending/optimistic, empty (first-time vs. zero-results), partial/truncated, error/validation/degraded, and offline/stale.
   - Functional motion and perceived performance: natural easing/spring physics, spatial continuity, interruptibility, responsiveness thresholds (<100ms instant, 100–300ms transitions, >1000ms explicit progress/skeletons), optimistic UI, and design-token/component governance.

3. **UX, cognitive psychology, and ethics (`ux-a11y`, `ui-ux-a11y`, `all`):**
   - HCI laws and cognitive load: Fitts's, Hick's, Jakob's, Miller's (chunking), Tesler's (absorb complexity in the system), Postel's, Doherty threshold (<400ms), Peak-End, Zeigarnik, Von Restorff, Serial Position, extraneous vs. intrinsic cognitive load, recognition over recall, progressive disclosure, and smart defaults.
   - Information architecture (ontology, taxonomy, choreography, wayfinding, information scent, search/faceted filtering), bad vs. intentional friction, Poka-Yoke error proofing, slips (undo/redo) vs. mistakes (guidance/previews), constructive 3-part error messages (what, why, exact recovery), onboarding/activation, microcopy/i18n/RTL resilience, and zero deceptive/dark patterns.

4. **Accessibility (`ux-a11y`, `ui-ux-a11y`, `all`):**
   - Perceivable (text alternatives, color-independent encodings, WCAG AA/AAA contrast, 200%–400% zoom/reflow without clipping), Operable (full keyboard operability with zero traps, logical focus order, modal focus trapping/restoration, touch/pointer target sizing and pointer-cancellation on release, `prefers-reduced-motion` safety), Understandable (no unexpected context changes on focus), and Robust (semantic native elements, strict heading order, programmatic name/role/value/state and live announcements).

5. **Developer Experience and software ergonomics (`dx-api`, `all`):**
   - API/CLI/component ergonomics: Principle of Least Astonishment (POLA), Pit of Success, convention over configuration, progressive disclosure in APIs, composability over flag explosion, orthogonality, naming symmetry, parse-don't-validate, unrepresentable illegal states, immutability, and idempotency.
   - Actionable 4-part developer diagnostics (what failed, where, why, how to fix), fail fast and loudly, structured observability, Time to First Hello World (TTFHW), Diátaxis documentation separation (Tutorials, How-To, Reference, Explanation), single-source living docs, fast local feedback loops, and graceful deprecation.

### Required Output Format

1. **Executive Assessment:** High-level maturity synthesis across audited domains plus the **Top 5 Highest-Leverage Interventions** ranked by user/developer impact vs. effort.
2. **Severity-Ranked Findings (`[P0]`–`[P3]`):**
   - `[P0]` Critical blockers (a11y barriers preventing task completion, data-loss vectors, broken core flows, deceptive patterns, silent API corruption)
   - `[P1]` Major friction and structural flaws (broken hierarchy, missing interactive states, high cognitive load, poor IA, under-typed/unergonomic DX)
   - `[P2]` Consistency and ergonomic improvements (spacing/type drift, weak microcopy, incomplete observability, doc gaps)
   - `[P3]` Polish and refinement (microinteractions, optical alignment, extra progressive disclosure)
   - Format every finding with: **ID & Title**, **Principle Violated** (exact domain + concept), **Location / Scope** (`path:line`, screen, or endpoint), **Mechanism of Failure**, and **Actionable Remediation**.

Execute per `OUTPUT_MODE` (report only under `read-only`; under `apply`, implement highest-severity fixes incrementally with passing build, lint, test, and live visual verification).
