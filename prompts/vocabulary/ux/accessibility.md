# Accessibility

## Conformance Foundations

- Floor-constraint posture (non-negotiable accessibility minimums)
- POUR principles (Perceivable, Operable, Understandable, Robust)
- WCAG 2.2 AA / AAA conformance
- EN 301 549 and regulatory conformance (European Accessibility Act, ADA, Section 508)
- Accessibility Conformance Report / ACR and WCAG-EM evaluation methodology
- Shift-left verification triad (automated lint, keyboard sweep, manual assistive-tech testing)
- Bolt-on accessibility overlay rejection (remediation at source markup and interaction)
- Permanent, temporary, and situational disabilities

## Perceivable

- Meaningful text alternatives (informative, decorative exclusion, complex)
- DOM reading order vs. visual layout parity (Meaningful Sequence, WCAG 1.3.2)
- Programmatic input purpose (autocomplete tokens for user data, WCAG 1.3.5)
- Color-independent redundant encodings (shape, icon, pattern, text)
- Text and non-text UI contrast (4.5:1 normal text and 3:1 large text, WCAG 1.4.3; 3:1 non-text UI, WCAG 1.4.11)
- Dynamic type and 200% text resize without loss of content or functionality
- Viewport reflow at 320 CSS px / 400% zoom (single-axis scroll except 2D-essential layouts, WCAG 1.4.10)
- Text spacing override resilience (1.5× line height, 2× paragraph, 0.12em letter, 0.16em word, WCAG 1.4.12)
- Content on Hover or Focus (dismissible, hoverable, persistent tooltips and popovers, WCAG 1.4.13)
- Orientation independence (WCAG 1.3.4 portrait and landscape parity)
- Synchronized captions, subtitles, transcripts, and audio descriptions
- Audio Control (>3s autoplay pause/stop or independent volume control, WCAG 1.4.2)
- Increased-contrast, forced-colors, and high-contrast mode parity
- Reduced-transparency preference parity (`prefers-reduced-transparency`)
- SDH (subtitles for the deaf and hard of hearing: they also name speakers, sounds, and music)
- Extended audio description vs. integrated description (the film pauses so that a description has enough time vs. the script itself says what matters in the picture)

## Operable

- Complete keyboard operability
- Zero keyboard focus traps
- Character Key Shortcuts safeguard (disable, remap, or focus-only for single-key shortcuts, WCAG 2.1.4)
- Logical programmatic and visual focus order
- Focus Visible and Focus Appearance (visible indicator, WCAG 2.4.7 AA; area of >=2 CSS px perimeter and >=3:1 change between states, WCAG 2.4.13 AAA)
- Focus Not Obscured (sticky headers, footers, banners, WCAG 2.4.11)
- Bypass Blocks (skip-to-main-content links and landmark jumps, WCAG 2.4.1)
- Descriptive page titles and SPA route-change focus and announcement management (WCAG 2.4.2)
- Timing adjustable and pause, stop, hide controls (WCAG 2.2.1 and 2.2.2)
- Photosensitive seizure safety (<=3 flashes/s or below flash threshold, WCAG 2.3.1)
- Vestibular safety and interaction-animation opt-out (WCAG 2.3.3 AAA, `prefers-reduced-motion`)
- Single-pointer alternatives for multipoint and path-based gestures (WCAG 2.5.1)
- Dragging Movements single-pointer alternative (WCAG 2.5.7)
- Target Size Minimum and Enhanced (24×24 CSS px or 24 px spacing, WCAG 2.5.8; 44×44 CSS px enhanced, WCAG 2.5.5)
- Pointer Cancellation (up-event activation, abort, undo, or reversal, WCAG 2.5.2)
- Motion actuation UI fallback and disable control (WCAG 2.5.4)

## Understandable

- Programmatic document and inline language declarations (`lang` attribute for speech synthesis, WCAG 3.1.1 / 3.1.2)
- COGA cognitive accessibility (clear mental models, memory aids, low-friction flows)
- Predictable context changes (no unexpected context shift on focus or input, WCAG 3.2.1 / 3.2.2)
- Consistent Help placement across views (WCAG 3.2.6)
- Redundant Entry prevention (session data reuse, WCAG 3.3.7)
- Accessible Authentication (no cognitive puzzles; autofill and paste support, WCAG 3.3.8)
- Error Identification and Error Suggestion (clear programmatic location and recovery guidance, WCAG 3.3.1 / 3.3.3)
- Error Prevention for legal, financial, and irreversible actions (reversible, checked, or confirmed, WCAG 3.3.4)

## Robust Semantics

- Native semantic platform controls first
- WAI-ARIA Authoring Practices Guide / APG composite widget contracts
- Logical heading hierarchy (no levels skipped going down, as good practice, not a WCAG failure by itself; WCAG 1.3.1 marked-up and 2.4.6 descriptive headings)
- Landmark regions (`banner`, `navigation`, `main`, `search`, `complementary`, `contentinfo`; unique labels for repeated landmarks or `region`)
- Programmatic name, role, value, and state
- Accessible Name and Description computation (AccName: label vs. helper and error description)
- Accessibility tree parity (DOM semantics vs. exposed platform accessibility tree)
- Label in Name (accessible name contains visible label text for voice control, WCAG 2.5.3)
- Single-tab-stop composite widgets
- Roving focus management vs. active-descendant focus (with scroll-into-view)
- Modal focus containment (Escape exit, inert background, deterministic focus restoration)
- Status Messages without stealing focus (`role="status"` / `role="alert"`, polite vs. assertive, atomic, busy suppression, WCAG 4.1.3)
- Visually hidden accessible text and WAI-ARIA Rule #4 (zero focusable elements inside `aria-hidden` subtrees)
- Screen-reader, magnifier, switch-access, and voice-control parity
