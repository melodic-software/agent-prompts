# Injectable Prompt Cards

Atomic, copy-pasteable recency nudges and operational controls organized along the six lifecycle stages (`0 Discover` through `5 Deliver`) plus `Anytime` session controls. Paste a single card or compose two or three at any point in a session, or switch them on in the Prompt Composer, to bring focused constraints back to the tail of the context window.

## Usage

- **Use at any time:** At the start, in the middle or at the end of a session. A card costs nothing until it is pasted or switched on.
- **Add, never replace:** A card adds to the session's instructions; approvals and prohibitions already loaded stay in force.
- **Compose cleanly:** Every card owns one concern (SRP) and links to its canonical deep reference or workflow below rather than duplicating long reference prose.
- **Prune on model upgrades:** Delete any card that newer frontier models follow reliably without prompting.

## Catalog

"When to Use" names a trigger that a person can observe. "Background" explains the method: a guide entry with its source, or a rule.

| Stage | Card | Title | When to Use | Background |
| :--- | :--- | :--- | :--- | :--- |
| `0 Discover` | [align-first.md](align-first.md) | Problem-first alignment | Ambiguous requirements or a suspected XY problem | [Problem Framing (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [ground-truth.md](ground-truth.md) | Empirical grounding | Ungrounded claims: from memory or without a source | [Research (Problem Solving)](../../guides/problem-solving.md#research) |
| `0 Discover` | [read-verbatim.md](read-verbatim.md) | Exhaustive verbatim read | Lossy summaries of a source where every detail counts | [Grounding and Evidence](../references/grounding-and-evidence.md) |
| `0 Discover` | [desired-state.md](desired-state.md) | Desired state | An outcome that must last, not a one-time task | [Desired state (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [stretch-goal.md](stretch-goal.md) | Set a stretch goal | A measurable result that needs more than incremental improvement | [Threshold and objective (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [wow-me.md](wow-me.md) | Wow me | Safe, predictable results where you want to be astonished | [Threshold and objective (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [leading-indicator.md](leading-indicator.md) | Find a leading indicator | Only lagging indicators warn you, although raw data exists | [Leading indicator (Problem Solving)](../../guides/problem-solving.md#experimentation) |
| `0 Discover` | [borrow-methods.md](borrow-methods.md) | Borrow methods from another field | An impasse: the field's own methods have failed | [Prior art (Problem Solving)](../../guides/problem-solving.md#research) |
| `1 Prototype` | [prototype-first.md](prototype-first.md) | Interactive prototype first | Look and feel is undecided, and production UI has not started | [Prototyping (Problem Solving)](../../guides/problem-solving.md#prototyping) |
| `2 Design` | [engineering-rules.md](engineering-rules.md) | Engineering rules re-anchor | Instruction drift, or a compacted session | [Architecture and Design](../references/architecture-and-design.md) |
| `2 Design` | [challenge-status-quo.md](challenge-status-quo.md) | Challenge the status quo | Status quo bias: kept only because it already exists | [Solution Design (Problem Solving)](../../guides/problem-solving.md#solution-design) |
| `2 Design` | [interactive-artifacts.md](interactive-artifacts.md) | Interactive artifacts | Static pages that you want to explore or decide on | [Direct manipulation (Problem Solving)](../../guides/problem-solving.md#solution-design) |
| `3 Implement` | [cut-waste.md](cut-waste.md) | Hunt waste and friction | Repetitive manual work, rework or recurring failures | [Continuous Improvement (Problem Solving)](../../guides/problem-solving.md#continuous-improvement) |
| `3 Implement` | [clean-cutover.md](clean-cutover.md) | Clean cutover, zero hacks | Workarounds instead of root-cause fixes, or legacy and replacement side by side | [Code Craft](../references/code-craft.md) |
| `4 Verify` | [live-browser-qa.md](live-browser-qa.md) | Live browser and outcome QA | UI work reported as done without end-to-end testing | [Verification and Quality](../references/verification-and-quality.md) |
| `4 Verify` | [acceptance-test.md](acceptance-test.md) | Independent acceptance test | Finished large, high-risk or user-facing work that no pull request review covers | [Independent verification (Problem Solving)](../../guides/problem-solving.md#evaluation) |
| `4 Verify` | [calibrate-judge.md](calibrate-judge.md) | Calibrate a judge | Repeated subjective judgments that you want to delegate | [Interrater reliability (Problem Solving)](../../guides/problem-solving.md#evaluation) |
| `5 Deliver` | [zero-leftovers-done.md](zero-leftovers-done.md) | Zero-leftovers completion gate | Work reported as done, before you merge or close the session | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [relieve-bottleneck.md](relieve-bottleneck.md) | Relieve the bottleneck | Growing queues or long lead times | [Bottleneck (Problem Solving)](../../guides/problem-solving.md#continuous-improvement) |
| `Anytime` | [cloud-agent.md](cloud-agent.md) | Cloud-first delegation | Local, non-interactive work that could run on any computer | [Cloud-First Local Orchestration](../workflows/cloud-orchestrate.md) |
| `Anytime` | [host-resource-triage.md](host-resource-triage.md) | Host resource self-triage | Host saturation, or a resource-intensive job about to start | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [autonomy-go.md](autonomy-go.md) | Autonomous execution | The agent hands commands, clicks or merges back to you | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [deconflict-peers.md](deconflict-peers.md) | Peer session deconfliction | Concurrent sessions in the same repository | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [rules-check.md](rules-check.md) | Rules check | A suspected rule violation, or a compliance check | [Operating Rules](../ROOT.md) |
| `Anytime` | [status-pulse.md](status-pulse.md) | Context-switch status pulse | Lost situation awareness after a context switch | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [unattended-run.md](unattended-run.md) | Unattended overnight run | Work still open before you step away or go to bed | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [clean-pause.md](clean-pause.md) | Clean pause and handoff | Work in progress before a pause or an account switch | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [rescan-resume.md](rescan-resume.md) | Rescan and resume | Resuming after a gap, when the known state may be stale | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [socratic-teaching.md](socratic-teaching.md) | Socratic teaching | An unfamiliar domain that you want to learn while working | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [ste-voice.md](ste-voice.md) | Simplified Technical English replies | Verbose or vague replies | [Communication and Handoff](../references/communication-and-handoff.md) |
