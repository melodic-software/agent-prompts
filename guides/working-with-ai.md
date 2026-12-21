# Working with AI

A human operator playbook covering twenty practical habits for getting high-signal, verifiable results from coding agents and AI collaborators. This guide is for people steering agents—not a runtime system prompt.

## Contents

- [Delegation and Specialist Roles](#delegation-and-specialist-roles)
- [Alignment and Framing](#alignment-and-framing)
- [Prompting and Context Hygiene](#prompting-and-context-hygiene)
- [Feedback and Verification Loops](#feedback-and-verification-loops)
- [Session Continuity and Voice](#session-continuity-and-voice)

## Delegation and Specialist Roles

### 1. Give every agent a name and one clear job

Do not treat an agent session as an anonymous dumping ground for unrelated requests. Assign a concrete role name (`migration-auditor`, `css-verifier`, `api-contract-author`) and a single bounded deliverable with explicit file ownership.

**Operator takeaway:** One named job per agent prevents scope creep, simplifies handoffs, and makes failures immediately attributable.

### 2. Route work to specialists instead of one generalist

A single long-lived generalist accumulates stale assumptions across planning, authoring, styling, and auditing. Split distinct disciplines—architecture, implementation, security review, visual QA—across focused specialist roles or fresh sessions tailored to each job.

**Operator takeaway:** Pair specialist prompts and narrow context with fresh review contexts so the author never grades its own work.

### 3. Delegate research instead of doing it yourself

When you need to inspect unfamiliar modules, trace call graphs, compare library APIs, or read primary documentation, dispatch an agent to gather grounded findings (`path:line`, verbatim outputs, official URLs) rather than manually hunting through tabs and files yourself.

**Operator takeaway:** Spend human attention on judgment calls and tradeoffs while agents handle exhaustive read-only reconnaissance.

### 4. Use swarms only when work can actually run in parallel

Multi-agent swarms add coordination overhead and context cost. Spawn parallel workers only when the work decomposes into genuinely independent slices with disjoint write boundaries (separate modules, tests, or divergent prototypes); keep tightly coupled sequential steps in a single thread.

**Operator takeaway:** Parallelize independent tracks and divergent explorations; serialize dependent critical paths.

## Alignment and Framing

### 5. Make agents restate the task before execution

Before non-trivial work begins, ask the agent to restate the goal, boundaries, constraints, and observable exit criteria in its own words. Hidden misunderstandings are cheap to catch in three lines of prose and expensive to unwind after twenty edited files.

**Operator takeaway:** Treat a crisp restatement—goal, context, boundaries, done-when—as the entry gate for multi-file changes.

### 6. If you are lost, ask for the vocabulary first

When you lack precision in an unfamiliar domain (colorimetry, rollback netcode, formal verification, visual hierarchy), ask the agent to map the field's core terms and trade-offs before asking it to build anything. You can also load matching atomic term lists from [prompts/vocabulary/README.md](../prompts/vocabulary/README.md) or run [tasks/reframe-problem-vocabulary/README.md](../tasks/reframe-problem-vocabulary/README.md).

**Operator takeaway:** Accurate domain vocabulary compresses vague wishes into exact engineering specifications.

### 7. Question the agent instead of only commanding it

Imperative orders ("implement X this way") invite compliance even when your premise is flawed. Ask diagnostic questions ("what breaks if we do X?", "what assumptions are we baking in?", "what simpler alternative solves the underlying problem?") to surface hidden failure modes early.

**Operator takeaway:** Alternate between asking sharp questions and giving clear decisions so the agent acts as a critical engineering partner.

### 8. Let it research and choose sensible defaults

Avoid micromanaging routine implementation details already settled by the repository or official documentation. Tell the agent to inspect existing exemplars, verify current primary docs, propose sensible defaults, and escalate only real product, architectural, or risk decisions.

**Operator takeaway:** Delegate low-stakes choices backed by workspace evidence; reserve human review for high-consequence boundaries.

### 9. Make consequences and success criteria explicit

Tell the agent what fails in production if a detail goes wrong (data loss, broken backward compatibility, layout shift, secret exposure) and state the exact observable evidence that defines completion. Clear stakes calibrate rigor far better than generic reminders to "be careful."

**Operator takeaway:** Concrete consequences and measurable exit criteria focus effort where defects actually hurt.

## Prompting and Context Hygiene

### 10. Ask for compressed answers when context gets noisy

Long threads accumulate stale logs, superseded plans, and verbose explanations that bury the signal. Explicitly ask for tightly compressed output—bulleted deltas, exact file paths, concrete numbers, and blockers only—whenever a conversation grows long or noisy.

**Operator takeaway:** Compression restores readability for you and preserves attention budget for the agent.

### 11. Do not waste maximum-effort reasoning tiers on trivial work

Reserve maximum-effort or frontier reasoning tiers for genuinely hard tasks: subtle concurrency bugs, architectural design, security audits, or complex migrations. Route boilerplate edits, mechanical transforms, and straightforward lookups to faster, lighter tiers or deterministic scripts.

**Operator takeaway:** Match model capability and reasoning budget to task complexity; script zero-judgment chores outright.

### 12. Use calm, high-standards ("calm rage") prompting to surface sharper corrections

When an agent cuts corners, rationalizes a partial fix, or delivers sloppy work, do not accept mediocrity or vent aimlessly. Deliver calm, direct, uncompromising feedback: name the exact defect, reject weak excuses, state the required engineering bar, and insist on root-cause resolution.

**Operator takeaway:** Firm, specific, unemotional pushback consistently snaps agents out of sycophantic shortcuts into rigorous engineering.

### 13. Scope feedback tightly — or replace a drifting agent with a fresh one

When correcting an active agent, target the exact line, invariant, or behavior that missed the mark. If a long session has accumulated contradictory attempts, sunk-cost bias, or context rot, stop arguing with the thread: capture the verified state in a short handoff note and launch a fresh agent.

**Operator takeaway:** Narrow feedback fixes isolated mistakes; a fresh context fixes systemic drift faster than ten corrective turns.

## Feedback and Verification Loops

### 14. Ask for explicit status updates

During multi-step or background work, request structured checkpoints: what is verified done, what is currently in flight, what remains, and what is blocked. Explicit status beats guessing whether an agent is making progress or spinning.

**Operator takeaway:** Short, factual status snapshots keep long runs steerable without micromanagement.

### 15. Run 1:1 check-ins with long-lived agents

For multi-phase efforts or standing specialist workers, pause periodically for a brief 1:1 check-in: ask what friction the agent is hitting, which constraints feel ambiguous, and what tool or workflow bottleneck is slowing it down. Fix the underlying workflow friction before continuing.

**Operator takeaway:** Periodic check-ins surface systemic bottlenecks and unclear specs before they compound into rework.

### 16. Give agents structured performance reviews

After a major milestone or recurring failure pattern, run a short retrospective on the session: what went well, which errors recurred, where instructions were vague, and what guardrail would have caught the issue automatically. Turn durable lessons into deterministic checks, tests, or tightened prompt rules.

**Operator takeaway:** Convert repeated operator corrections into permanent repository guardrails rather than repeating them by hand every session.

### 17. Build verification and feedback loops directly into the workflow

Never rely on prose alone to enforce quality. Shift review criteria left into fast local hooks, linters, type checks, architecture tests, contract tests, and CI gates so the agent receives immediate, objective pass/fail feedback while it works.

**Operator takeaway:** Tight automated feedback loops multiply agent reliability more than longer prompt instructions ever will.

### 18. Let agents test the product themselves end to end

Mechanical build and unit checks prove code compiles, not that the product works for a user. Give agents thin, repeatable harnesses to launch the app, exercise real API/CLI/UI flows, inspect rendered viewports and states, read console and network logs, and verify fixes against the live symptom.

**Operator takeaway:** An agent that can observe the running product closes the loop on real user-facing defects before handoff.

## Session Continuity and Voice

### 19. End every session with a concise handoff note

Before closing a working session—or whenever switching threads—have the agent write a compact handoff capturing active branch/worktree, modified files, verified checks, open blockers, settled decisions, and the exact next action. Persist it in a tracked doc, issue, or local scratch note rather than leaving it trapped in scrollback.

**Operator takeaway:** Durable handoff notes make every fresh session pick up cleanly without expensive rediscovery.

### 20. Use low-latency voice and speech tools whenever voice belongs in the loop

Typing is not always the fastest interface for brainstorming, architectural walk-throughs, hands-free status reviews, or interactive testing. Use low-latency speech-to-text and text-to-speech tools whenever spoken input or audio feedback accelerates thinking, review, or real-time collaboration.

**Operator takeaway:** Match the modality to the task—use fast voice tooling for fluid ideation and review, and structured text for precise diffs and contracts.
