# UX Psychology, Information Architecture, and Flows Vocabulary

Read when designing or auditing user flows, navigation, information architecture, search and filtering, forms, onboarding, error recovery, or interface microcopy.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Cognitive Laws and Behavioral Psychology](#cognitive-laws-and-behavioral-psychology)
- [Usability Heuristics and Flow Architecture](#usability-heuristics-and-flow-architecture)
- [Information Architecture, Navigation, and Search](#information-architecture-navigation-and-search)
- [Forms, Friction, Error Recovery, and UX Writing](#forms-friction-error-recovery-and-ux-writing)

## Cognitive Laws and Behavioral Psychology

- **Decision and interaction laws:** Fitts's law (target size and distance), Hick-Hyman law (choice count and complexity), Jakob's law (external convention familiarity), Miller's law and working-memory chunking, Tesler's law (conservation of complexity—absorb complexity in the system rather than pushing it onto users), Postel's law (forgiving input acceptance, strict canonical output), Parkinson's law, Choice Overload.
- **Memory, attention, and perception:** Cognitive Load theory (intrinsic, extraneous, germane load), mental model vs. conceptual model alignment, recognition over recall, Peak-End rule, Goal-Gradient effect, Zeigarnik effect, Von Restorff (isolation) effect, Serial Position effect (primacy and recency), Aesthetic-Usability effect, Paradox of the Active User, selective attention, banner blindness and change blindness, habituation, anchoring/framing and default/status-quo effects.

## Usability Heuristics and Flow Architecture

- **Usability heuristics:** Visibility of system status, match between system and real-world domain language, user control and freedom (clear undo and emergency exits), internal and external consistency, error prevention over post-hoc recovery, recognition rather than recall, flexibility and efficiency of use (accelerators for experts), minimalist signal density, actionable error diagnosis, contextual just-in-time help.
- **Flows and activation:** Golden path, progressive disclosure (primary path first, advanced controls revealed on demand), choice architecture and safe smart defaults, onboarding / first-time user experience (FTUE) and time-to-value activation, contextual guidance, keyboard-first shortcuts and command palettes, preserving user state and intent across authentication, redirects, and back-navigation.

## Information Architecture, Navigation, and Search

- **Structure and wayfinding:** Ontology, taxonomy, and choreography; wayfinding (where am I, where have I been, where can I go, how do I get back); navigation topologies (flat, hierarchical, hub-and-spoke, tabbed); persistent landmarks and breadcrumbs; information scent; balancing flat vs. deep hierarchies.
- **Discovery and filtering:** Search ergonomics (autocomplete, typo tolerance, scoped and recent queries, constructive zero-result recovery), faceted navigation and multi-filter composition with live result counts, active-filter chips, and one-action filter reset.

## Forms, Friction, Error Recovery, and UX Writing

- **Forms and validation:** Single-column vs. multi-step form choreography, forgiving input parsing and non-obstructive masks, reward-early/punish-late inline validation vs. submit validation, preserving all user input on failure, autofill-friendly field semantics.
- **Friction and error proofing:** Bad friction vs. intentional (good) friction scaled proportionally to blast radius (undo toast -> inline confirmation -> typed confirmation for irreversible destructive actions), Poka-Yoke (error proofing), slips (unintended execution errors—mitigate with undo/redo and constraints) vs. mistakes (mental-model errors—mitigate with previews, clear conceptual models, and guidance), constructive 3-part error messages (what failed, why, exact recovery action).
- **UX writing and microcopy:** Front-loaded scannable labels, verb-first explicit actions ("Delete project" over ambiguous "OK"), active voice, consistent terminology without synonym drift, layered help (inline hint -> tooltip -> contextual reference), actionable empty states that explain value and offer the primary creation path.
