# Accessibility, Internationalization, and Ethics Vocabulary

Read when designing, building, or auditing inclusive interfaces, keyboard and assistive-technology support, localization or bidirectional layouts, or consent and monetization flows.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Accessibility Foundations: POUR and WCAG 2.2](#accessibility-foundations-pour-and-wcag-22)
- [Assistive Technology and Keyboard Mechanics](#assistive-technology-and-keyboard-mechanics)
- [Internationalization and Localization](#internationalization-and-localization)
- [Ethical Design and Deceptive-Pattern Prevention](#ethical-design-and-deceptive-pattern-prevention)

## Accessibility Foundations: POUR and WCAG 2.2

- **Floor-constraint posture:** Treat core accessibility minimums, global text resilience, and non-deceptive ethics as non-negotiable floor constraints—surface existing brownfield contrast, focus, or consent gaps explicitly with concrete remediation proposals rather than silently drifting or rubber-stamping defects.
- **Perceivable:** Meaningful text alternatives (distinguishing informative content from decorative suppression), color-independent redundant encodings (shape, icon, pattern, or label for color-vision deficiency), WCAG AA/AAA text and non-text UI contrast, 200% text resize and 400% viewport reflow without clipping or horizontal scrolling, synchronized captions, transcripts, and audio descriptions.
- **Operable:** Complete keyboard operability with zero focus traps, logical focus order, Focus Not Obscured (sticky headers, footers, or banners never hiding the focused control), high-contrast Focus Appearance, skip links, Dragging Movements (single-pointer click/tap alternative for every drag interaction), Target Size Minimum (at least 24×24 minimum / 44×44 touch ergonomic targets with adequate spacing), pointer cancellation on release, vestibular safety honoring reduced-motion preference, increased-contrast and forced-color / high-contrast mode parity.
- **Understandable:** Predictable context changes (never navigating, submitting, or shifting context on focus alone), Consistent Help placement across views, Redundant Entry prevention (auto-populating or offering previously entered session data), Accessible Authentication (no mandatory cognitive or memory puzzles; full password-manager, autofill, and paste support).

## Assistive Technology and Keyboard Mechanics

- **Semantics and naming:** Native semantic platform controls first over custom re-implementations, strict heading hierarchy without skipped levels for styling, uniquely named landmark regions (main, navigation, search, complementary, content info), programmatic name, role, value, and state, Label in Name (visible label matches accessible name for voice control).
- **Focus and live announcements:** Single-tab-stop composite widgets (roving tabindex vs. active-descendant focus management with explicit scroll-into-view), modal focus trapping with inert background and deterministic focus restoration on close, live-region announcements (polite vs. assertive interruption levels, atomic whole-region reads, busy suppression during updates), visually hidden screen-reader text vs. decorative exclusion.

## Internationalization and Localization

- **Layout and directionality:** Flow-relative / logical layout properties (inline-start/end and block-start/end instead of physical left/right), right-to-left (RTL) layout mirroring, directional vs. non-directional icon mirroring (mirror navigation and progress arrows, keep universal and media playback icons), Unicode bidirectional (bidi) isolation for mixed LTR/RTL strings, numbers, and user-generated content.
- **Expansion, formatting, and scripts:** 30–50% text-expansion and contraction headroom with flexible wrapping containers, zero text baked into raster or vector images, pseudolocalization stress testing (accented, expanded, and bidi strings), CLDR locale-aware formatting (dates, calendars, times, timezones, currencies, numbers, units, collation), CLDR grammatical plural categories (zero/one/two/few/many/other—never concatenating translated sentence fragments), grapheme-cluster-safe truncation and character counting, CJK and non-space line-breaking, culturally neutral name and address forms (no mandatory first/last split or ASCII-only assumptions).

## Ethical Design and Deceptive-Pattern Prevention

- **Symmetric consent and transparency:** Equal visual weight and interaction effort to accept or reject consent, tracking, and subscriptions; upfront total pricing and honest disclosures; clear, friction-matched cancellation and data-deletion paths.
- **Deceptive patterns rejected:** Obstruction / hard to cancel (roach motel), sneaking and hidden costs (drip pricing), confirmshaming, visual interference and misdirection, trick wording (double negatives, ambiguous opt-outs), forced action and forced continuity, fake urgency and fake scarcity, fake social proof, disguised advertisements, persistent nagging, and asymmetric privacy manipulation.
