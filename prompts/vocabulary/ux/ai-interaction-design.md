# AI Interaction Design

## Autonomy and Initiative

- Mixed-initiative interaction
- Adjustable autonomy (assist, collaborate, delegate)
- Async background-agent delegation UX (progress feeds, interrupt hooks, review queues)
- Human-in-the-loop review
- Human-on-the-loop supervision
- Approval gates for irreversible or external side effects
- Interruptibility (visible immediate stop control)
- Scoped action and tool-permission boundaries
- Graceful handoff between automated and manual control
- Direct manipulation of generated artifacts
- Inline diff review and selective accept/reject

## Transparency and Trust Calibration

- Trust calibration (matching confidence to actual reliability)
- Provenance and inline source citations
- Claim-level citation highlighting (span-to-source verification)
- Uncertainty and confidence signaling
- Grounding visibility (distinguishing sourced facts from synthesis)
- Hallucination disclosure and verification cues
- Collapsible reasoning-trace transparency
- Inspectable step traces and tool-call visibility
- Capability and limitation framing
- Clear attribution of AI-generated vs. human-authored content
- Action audit trail and inspectable change history

## Streaming, Iteration, and Output Ergonomics

- Streaming responses
- Progressive structured rendering
- Skeleton-to-stream layout stability
- Cancellable and resumable generation
- Partial-output preservation on interruption
- Multi-candidate comparison and branching
- Scoped regeneration and iterative refinement controls
- Generative-media iteration UX (seed locking, variation grids, inpainting masks)
- Deterministic undo and rollback for agent actions
- Context-window, compute, and quota budget visibility

## Context, Memory, and Evaluation UX

- Explicit context-scope indicators (active files, selection, conversation)
- Attachable, removable, and inspectable context sources
- Transparent memory inspection, editing, and forgetting
- Untrusted-content isolation and prompt-injection safety cues
- Sandboxed dry-run preview before destructive changes
- Seamless fallback to deterministic UI controls
- Structured input scaffolds (over blank prompt boxes)
- Domain-specific starter prompts and concrete examples
- Implicit and explicit evaluation feedback telemetry (accept, edit, revert, rating signals)
