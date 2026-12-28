# User Flows

## Flow Architecture

- Golden path vs. happy path (macro value route vs. error-free task path)
- Red routes (high-frequency, high-value critical user journeys)
- Task flow vs. user flow (single linear goal vs. branching multi-entry paths)
- Flow topology selection (linear tunnel, hub-and-spoke, non-linear canvas)
- Edge-case and failure recovery paths
- Dead-end prevention and constructive fallback routing (expired links, revoked access, missing records)
- Progressive disclosure
- Safe non-destructive defaults
- Low floor, high ceiling (easy start with expert depth)
- Explicit escape hatches
- Post-auth intent preservation and redirect restoration
- Resumable multi-session workflows
- Asynchronous long-running task handoff (non-blocking continuation and completion re-entry)
- Multi-actor handoff flows (approvals, share-link access requests, cross-role transitions)
- Cross-device handoff flows (QR, magic link, synced draft continuity)
- Deep linking and deferred deep linking (preserving destination across install or auth)
- Back-navigation fidelity
- Task branching and convergence
- Guest checkout with post-purchase account-creation deferral

## First-Time Onboarding

- First-time user experience / FTUE
- Time-to-value / TTV compression
- Gradual engagement (deferring account gates)
- Template-seeded empty-state onboarding (blank-canvas mitigation)
- Sample and demo data seeding
- Dismissible setup checklists and opt-in interactive walkthroughs
- Pull-triggered contextual revelations over upfront feature tours
- Permission priming and just-in-time permission requests (with denied-state recovery)

## Confirmation Safeguards

- Protective vs. accidental friction (intentional vs. unintended friction)
- Blast-radius-scaled confirmation ladder (undo toast → inline confirm → typed confirmation)
- Undo-first recovery over blocking confirmation dialogs for reversible actions (destructive or financial ones still ask for confirmation)
- Undoable bulk-action flows
- Destructive-action spatial separation and automaticity prevention (avoiding "cry-wolf" dialogs)
- Safe mid-flow cancellation and draft-preserving exit

## Journey Mapping

- User flow diagram
- Wireflow
- Task analysis (Hierarchical Task Analysis and Cognitive Task Analysis)
- User journey map
- Service blueprint lanes (physical/digital evidence, customer actions, frontstage, backstage, and support processes)
- Service blueprint dividing lines (line of interaction, line of visibility, and line of internal interaction)
- Service blueprint fail-point and wait-time analysis
