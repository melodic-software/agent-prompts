# Accessibility

## Governance and Foundations

- Floor-constraint posture (non-negotiable accessibility minimums)
- POUR principles (Perceivable, Operable, Understandable, Robust)
- WCAG 2.2 AA / AAA conformance
- Permanent, temporary, and situationally induced impairments

## Perceivable

- Meaningful text alternatives (informative, decorative exclusion, complex)
- Color-independent redundant encodings (shape, icon, pattern, text)
- Text and non-text UI contrast ratios
- Dynamic type and 200% text resize without loss of content or functionality
- 400% viewport reflow without clipping or two-dimensional scrolling
- Synchronized captions, subtitles, transcripts, and audio descriptions
- Increased-contrast and forced-colors / high-contrast mode parity

## Operable

- Complete keyboard operability
- Zero keyboard focus traps
- Logical programmatic and visual focus order
- Focus Not Obscured (sticky headers, footers, banners)
- High-contrast Focus Appearance
- Skip-to-main-content links
- Dragging Movements single-pointer alternative
- Target Size Minimum (24×24 minimum / 44×44 touch ergonomic targets)
- Pointer cancellation on release
- Vestibular safety and reduced-motion preference

## Understandable

- Predictable context changes (no context shift on focus alone)
- Consistent Help placement across views
- Redundant Entry prevention (session data reuse)
- Accessible Authentication (no cognitive puzzles; autofill and paste support)
- Clear error identification and recovery suggestions

## Semantics, Focus, and Assistive Technology

- Native semantic platform controls first
- Strict heading hierarchy without skipped levels
- Uniquely named landmark regions (main, navigation, search, complementary)
- Programmatic name, role, value, and state
- Label in Name (visible label matches accessible name for voice control)
- Single-tab-stop composite widgets
- Roving focus management vs. active-descendant focus (with scroll-into-view)
- Modal focus trapping with inert background and deterministic focus restoration
- Live-region announcements (polite vs. assertive, atomic, busy suppression)
- Visually hidden screen-reader text vs. decorative exclusion
- Screen-reader, magnifier, switch-access, and voice-control parity
