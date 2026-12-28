## Parameters

- `SCOPE`: `current-repository` (explicit UI screens, components, design artifacts, APIs, CLIs, docs, or repository paths)
- `DOMAINS`: `all` (`all` | `visual-ui` | `ux-a11y` | `ui-ux-a11y` | `dx-api`)
- `DESIGN_SYSTEM`: `respect-existing` (`respect-existing` | `greenfield` — `respect-existing` treats any repository/organization design system as authoritative first; `greenfield` proposes a coherent system from first principles)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Perform an evidence-based, impact-ranked, platform-agnostic Design, UI, UX, Accessibility, and Developer Experience (DX) audit of `SCOPE` covering the selected `DOMAINS`, honoring `DESIGN_SYSTEM` (when `respect-existing`, audit within and enforce the repository's existing design tokens, components, and conventions rather than inventing conflicting styles).

Inspect actual code, rendered UI (when runnable), APIs, CLIs, and docs directly, and base every finding on what you inspected. Evaluate every applicable area below:

1. **Visual design (`visual-ui`, `ui-ux-a11y`, `all`):** focal point and hierarchy, spacing and alignment, typography (45–75 character body measure, tabular numerals in aligned columns, truncation and overflow), semantic color across light, dark, and system themes, and zero cumulative layout shift.

2. **UI states, interaction, and motion (`visual-ui`, `ui-ux-a11y`, `all`):**
   - Affordances and immediate feedback, interruptible motion, and design-token and component governance.
   - Complete interactive/data state matrix: default, hover, focus-visible, active/pressed, selected/current, disabled/read-only (with reason when non-obvious), loading/pending/optimistic, empty (first-time vs. zero-results), partial/truncated, error/validation/degraded, and offline/stale.
   - Responsiveness thresholds: <100ms instant, 100–300ms transitions, <400ms system response, >1000ms explicit progress or skeletons.

3. **UX and ethics (`ux-a11y`, `ui-ux-a11y`, `all`):** cognitive load, information architecture and findability, error prevention, undo, and 3-part error messages (what, why, exact recovery), onboarding, microcopy, i18n and RTL resilience, and zero deceptive patterns.

4. **Accessibility (`ux-a11y`, `ui-ux-a11y`, `all`):** WCAG AA/AAA contrast and color-independent encodings, text alternatives, 200%–400% zoom and reflow without clipping, full keyboard operability with logical focus order and modal focus restoration, target size and pointer cancellation, `prefers-reduced-motion`, and programmatic name, role, value, state, heading order, and live announcements.

5. **Developer experience (`dx-api`, `all`):** API, CLI, and component ergonomics, 4-part diagnostics (what failed, where, why, how to fix), time to a first working example, documentation that separates tutorials, how-to, reference, and explanation, fast local feedback, and graceful deprecation.

### Required Output Format

1. **Executive Assessment:** High-level maturity synthesis across audited domains plus the **Top 5 Highest-Leverage Interventions** ranked by user/developer impact vs. effort.
2. **Severity-Ranked Findings (`[P0]`–`[P3]`):**
   - `[P0]` Critical blockers (a11y barriers preventing task completion, data-loss vectors, broken core flows, deceptive patterns, silent API corruption)
   - `[P1]` Major friction and structural flaws (broken hierarchy, missing interactive states, high cognitive load, poor IA, under-typed/unergonomic DX)
   - `[P2]` Consistency and ergonomic improvements (spacing/type drift, weak microcopy, incomplete observability, doc gaps)
   - `[P3]` Polish and refinement (microinteractions, optical alignment, extra progressive disclosure)
   - Format every finding with: **ID & Title**, **Principle Violated** (exact domain + concept), **Location / Scope** (`path:line`, screen, or endpoint), **Mechanism of Failure**, and **Actionable Remediation**.

Execute per `OUTPUT_MODE` (report only under `read-only`; under `apply`, implement highest-severity fixes incrementally with passing build, lint, test, and live visual verification).
