# Accessibility

## Governance and Foundations

- Floor-constraint posture (non-negotiable accessibility minimums)
- POUR principles (Perceivable, Operable, Understandable, Robust)
- WCAG 2.2 AA / AAA conformance
- Bolt-on accessibility overlay rejection (remediation at source markup and interaction)
- Permanent, temporary, and situationally induced impairments

## Perceivable

- Meaningful text alternatives (informative, decorative exclusion, complex)
- Color-independent redundant encodings (shape, icon, pattern, text)
- Text and non-text UI contrast ratios
- Dynamic type and 200% text resize without loss of content or functionality
- 400% viewport reflow without clipping or two-dimensional scrolling
- Orientation independence (WCAG 1.3.4 portrait and landscape parity)
- Synchronized captions, subtitles, transcripts, and audio descriptions
- Autoplay audio suppression and independent mute controls (WCAG 1.4.2)
- Increased-contrast and forced-colors / high-contrast mode parity
- SDH (subtitles for the deaf and hard of hearing: they also name speakers, sounds, and music)
- Extended audio description vs. integrated description (the film pauses so that a description has enough time vs. the script itself says what matters in the picture)

## Operable

- Complete keyboard operability
- Zero keyboard focus traps
- Logical programmatic and visual focus order
- Focus Not Obscured (sticky headers, footers, banners)
- High-contrast Focus Appearance
- Skip-to-main-content links
- Timing adjustable and pause, stop, hide controls (WCAG 2.2.1 and 2.2.2)
- Dragging Movements single-pointer alternative
- Target Size Minimum (24×24 minimum / 44×44 touch ergonomic targets)
- Pointer cancellation on release
- Vestibular safety and reduced-motion preference

## Understandable

- COGA cognitive accessibility (clear mental models, memory aids, low-friction flows)
- Predictable context changes (no context shift on focus alone)
- Consistent Help placement across views
- Redundant Entry prevention (session data reuse)
- Accessible Authentication (no cognitive puzzles; autofill and paste support)
- Clear error identification and recovery suggestions

## Semantics, Focus, and Assistive Technology

- Native semantic platform controls first
- WAI-ARIA Authoring Practices Guide (APG) composite widget contracts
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
