# Injectable Prompt Cards

Atomic, copy-pasteable recency nudges and operational controls organized along the six lifecycle stages (`0 Discover` through `5 Deliver`) plus `Anytime` session controls. Paste a single card or compose two or three at any point in a session, or switch them on in the Prompt Composer, to bring focused constraints back to the tail of the context window.

## Usage

- **Use at any time:** At the start, in the middle or at the end of a session. A card costs nothing until it is pasted or switched on.
- **Add, never replace:** A card adds to the session's instructions; approvals and prohibitions already loaded stay in force.
- **Compose cleanly:** Every card owns one concern (SRP) and links to its canonical deep reference or workflow below rather than duplicating long reference prose.
- **Prune on model upgrades:** Delete any card that newer frontier models follow reliably without prompting.

## Catalog

| Stage | Card | Title | When to Use | Deep Owner |
| :--- | :--- | :--- | :--- | :--- |
| `0 Discover` | [align-first.md](align-first.md) | Problem-first alignment | Before building any ambiguous or non-trivial feature | [references/clarifying-and-scope.md](../references/clarifying-and-scope.md) |
| `0 Discover` | [ground-truth.md](ground-truth.md) | Empirical grounding | Research, decisions, or whenever an agent guesses from memory | [references/grounding-and-evidence.md](../references/grounding-and-evidence.md) |
| `0 Discover` | [read-verbatim.md](read-verbatim.md) | Exhaustive verbatim read | Auditing specs, docs, or transcripts without summarization loss | [references/grounding-and-evidence.md](../references/grounding-and-evidence.md) |
| `0 Discover` | [desired-state.md](desired-state.md) | Desired state | Something should stay true, not just get done once | [references/clarifying-and-scope.md](../references/clarifying-and-scope.md) |
| `0 Discover` | [stretch-goal.md](stretch-goal.md) | Set a stretch goal | Something should get much better, and it can be measured | [references/clarifying-and-scope.md](../references/clarifying-and-scope.md) |
| `0 Discover` | [leading-indicator.md](leading-indicator.md) | Find a leading indicator | There is enough raw data, and something may be missing in it | [references/grounding-and-evidence.md](../references/grounding-and-evidence.md) |
| `0 Discover` | [borrow-methods.md](borrow-methods.md) | Borrow methods from another field | Work is stuck, and the usual methods of its field have failed | [references/grounding-and-evidence.md](../references/grounding-and-evidence.md) |
| `1 Prototype` | [prototype-first.md](prototype-first.md) | Interactive prototype first | Before committing to production UI or risky UX layout | [references/clarifying-and-scope.md](../references/clarifying-and-scope.md) |
| `2 Design` | [engineering-rules.md](engineering-rules.md) | Engineering rules re-anchor | Restating the engineering rules after drift or compaction | [references/architecture-and-design.md](../references/architecture-and-design.md) |
| `2 Design` | [challenge-status-quo.md](challenge-status-quo.md) | Challenge the status quo | Stress-testing legacy code, ADRs, or your own assumptions | [references/architecture-and-design.md](../references/architecture-and-design.md) |
| `3 Implement` | [cut-waste.md](cut-waste.md) | Hunt waste and friction | Mid-session efficiency, uniformity, and Boy Scout cleanup pass | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `3 Implement` | [clean-cutover.md](clean-cutover.md) | Clean cutover, zero hacks | Migrations, refactors, or preventing band-aid workarounds | [references/code-craft.md](../references/code-craft.md) |
| `4 Verify` | [live-browser-qa.md](live-browser-qa.md) | Live browser and outcome QA | Verifying UI apps and real outcomes end-to-end before sign-off | [references/verification-and-quality.md](../references/verification-and-quality.md) |
| `4 Verify` | [acceptance-test.md](acceptance-test.md) | Independent acceptance test | Large, risky or visible work is finished, and no pull request review covers it | [references/verification-and-quality.md](../references/verification-and-quality.md) |
| `4 Verify` | [calibrate-judge.md](calibrate-judge.md) | Calibrate a judge | You judge the same kind of result by eye again and again | [references/verification-and-quality.md](../references/verification-and-quality.md) |
| `5 Deliver` | [zero-leftovers-done.md](zero-leftovers-done.md) | Zero-leftovers completion gate | Final check before merging or closing any session | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
| `Anytime` | [relieve-bottleneck.md](relieve-bottleneck.md) | Relieve the bottleneck | Work piles up, or a process feels slow | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `Anytime` | [cloud-agent.md](cloud-agent.md) | Cloud-first delegation | Keeping local sessions thin while offloading non-interactive work to cloud workflows | [workflows/cloud-orchestrate.md](../workflows/cloud-orchestrate.md) |
| `Anytime` | [host-resource-triage.md](host-resource-triage.md) | Host resource self-triage | Probing local CPU, memory, disk, and peer load before heavy local work or cloud offload | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `Anytime` | [autonomy-go.md](autonomy-go.md) | Autonomous execution | Agent hands executable commands, clicks, or merges back to you | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `Anytime` | [deconflict-peers.md](deconflict-peers.md) | Peer session deconfliction | Touching shared repos while concurrent sessions are running | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `Anytime` | [rules-check.md](rules-check.md) | Rules check | Typing "rules check" to test current work against every rule that applies to it | [ROOT.md](../ROOT.md) |
| `Anytime` | [status-pulse.md](status-pulse.md) | Context-switch status pulse | Checking progress, blockers, decisions, and ETA across sessions | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
| `Anytime` | [unattended-run.md](unattended-run.md) | Unattended overnight run | Stepping away or going to bed while keeping HITL gates intact | [references/execution-and-safety.md](../references/execution-and-safety.md) |
| `Anytime` | [clean-pause.md](clean-pause.md) | Clean pause and handoff | Reaching a safe stopping point before pausing or switching accounts | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
| `Anytime` | [rescan-resume.md](rescan-resume.md) | Rescan and resume | Returning after a gap or account rotation without stale drift | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
| `Anytime` | [socratic-teaching.md](socratic-teaching.md) | Socratic teaching | Learning an unfamiliar domain while the work continues | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
| `Anytime` | [ste-voice.md](ste-voice.md) | Simplified Technical English replies | Replies are long, vague or full of filler | [references/communication-and-handoff.md](../references/communication-and-handoff.md) |
