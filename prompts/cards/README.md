# Injectable Prompt Cards

Atomic, copy-pasteable recency nudges and operational controls organized along the six lifecycle stages (`0 Discover` through `5 Deliver`) plus `Anytime` session controls. Paste a single card or compose two or three at any point in a session, or switch them on in the Prompt Composer, to bring focused constraints back to the tail of the context window.

## Usage

- **Use at any time:** At the start, in the middle or at the end of a session. A card costs nothing until it is pasted or switched on.
- **Add, never replace:** A card adds to the session's instructions; approvals and prohibitions already loaded stay in force.
- **Compose cleanly:** Every card owns one concern (SRP) and links to its canonical deep reference or workflow below rather than duplicating long reference prose.
- **Prune on model upgrades:** Delete any card that newer frontier models follow reliably without prompting.

## Catalog

"When to Use" names a sign that a person can notice. "Deep Owner" explains the method: an entry of a guide, with its source, or a rule.

| Stage | Card | Title | When to Use | Deep Owner |
| :--- | :--- | :--- | :--- | :--- |
| `0 Discover` | [align-first.md](align-first.md) | Problem-first alignment | The request is unclear, or several solutions would fit it | [Problem Framing (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [ground-truth.md](ground-truth.md) | Empirical grounding | An agent answers from memory, or a decision rests on a claim without a source | [Research (Problem Solving)](../../guides/problem-solving.md#research) |
| `0 Discover` | [read-verbatim.md](read-verbatim.md) | Exhaustive verbatim read | An agent skims or summarizes a source in which every detail counts | [Grounding and Evidence](../references/grounding-and-evidence.md) |
| `0 Discover` | [desired-state.md](desired-state.md) | Desired state | Something should stay true, not just get done once | [Desired state (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [stretch-goal.md](stretch-goal.md) | Set a stretch goal | Something should get much better, and it can be measured | [Threshold and objective (Problem Solving)](../../guides/problem-solving.md#problem-framing) |
| `0 Discover` | [leading-indicator.md](leading-indicator.md) | Find a leading indicator | There is enough raw data, and something may be missing in it | [Leading indicator (Problem Solving)](../../guides/problem-solving.md#experimentation) |
| `0 Discover` | [borrow-methods.md](borrow-methods.md) | Borrow methods from another field | Work is stuck, and the usual methods of its field have failed | [Prior art (Problem Solving)](../../guides/problem-solving.md#research) |
| `1 Prototype` | [prototype-first.md](prototype-first.md) | Interactive prototype first | You can judge the result only by seeing it, and nothing is built yet | [Prototyping (Problem Solving)](../../guides/problem-solving.md#prototyping) |
| `2 Design` | [engineering-rules.md](engineering-rules.md) | Engineering rules re-anchor | The agent drifts from the engineering rules, or the session was compacted | [Architecture and Design](../references/architecture-and-design.md) |
| `2 Design` | [challenge-status-quo.md](challenge-status-quo.md) | Challenge the status quo | Something is kept only because it already exists | [Solution Design (Problem Solving)](../../guides/problem-solving.md#solution-design) |
| `3 Implement` | [cut-waste.md](cut-waste.md) | Hunt waste and friction | The agent repeats steps, or the same problem keeps coming back | [Continuous Improvement (Problem Solving)](../../guides/problem-solving.md#continuous-improvement) |
| `3 Implement` | [clean-cutover.md](clean-cutover.md) | Clean cutover, zero hacks | A fix works around the cause, or old and new versions exist side by side | [Code Craft](../references/code-craft.md) |
| `4 Verify` | [live-browser-qa.md](live-browser-qa.md) | Live browser and outcome QA | An app change is called done, but nobody has opened the app | [Verification and Quality](../references/verification-and-quality.md) |
| `4 Verify` | [acceptance-test.md](acceptance-test.md) | Independent acceptance test | Large, risky or visible work is finished, and no pull request review covers it | [Independent verification (Problem Solving)](../../guides/problem-solving.md#evaluation) |
| `4 Verify` | [calibrate-judge.md](calibrate-judge.md) | Calibrate a judge | You judge the same kind of result by eye again and again | [Interrater reliability (Problem Solving)](../../guides/problem-solving.md#evaluation) |
| `5 Deliver` | [zero-leftovers-done.md](zero-leftovers-done.md) | Zero-leftovers completion gate | The agent says that it is done, and you are about to merge or close the session | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [relieve-bottleneck.md](relieve-bottleneck.md) | Relieve the bottleneck | Work piles up, or a process feels slow | [Bottleneck (Problem Solving)](../../guides/problem-solving.md#continuous-improvement) |
| `Anytime` | [cloud-agent.md](cloud-agent.md) | Cloud-first delegation | A local session does work that needs neither you nor this computer | [Cloud-First Local Orchestration](../workflows/cloud-orchestrate.md) |
| `Anytime` | [host-resource-triage.md](host-resource-triage.md) | Host resource self-triage | The computer is slow, or heavy work is about to start on it | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [autonomy-go.md](autonomy-go.md) | Autonomous execution | The agent hands commands, clicks or merges back to you | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [deconflict-peers.md](deconflict-peers.md) | Peer session deconfliction | More than one session works in the same repository | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [rules-check.md](rules-check.md) | Rules check | The work may have broken a rule, or you want evidence that it did not | [Operating Rules](../ROOT.md) |
| `Anytime` | [status-pulse.md](status-pulse.md) | Context-switch status pulse | You come back to a session and have lost the overview | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [unattended-run.md](unattended-run.md) | Unattended overnight run | You are about to step away or go to bed while work is still open | [Execution and Safety](../references/execution-and-safety.md) |
| `Anytime` | [clean-pause.md](clean-pause.md) | Clean pause and handoff | You want to pause or switch accounts while work is still running | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [rescan-resume.md](rescan-resume.md) | Rescan and resume | A session continues after a gap, and things may have changed since | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [socratic-teaching.md](socratic-teaching.md) | Socratic teaching | The work is in a field that you do not know well yet | [Communication and Handoff](../references/communication-and-handoff.md) |
| `Anytime` | [ste-voice.md](ste-voice.md) | Simplified Technical English replies | Replies are long, vague or full of filler | [Communication and Handoff](../references/communication-and-handoff.md) |
