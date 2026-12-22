# Working with AI

A human operator playbook covering twenty-five practical habits for getting high-signal, verifiable results from coding agents and AI collaborators. This guide is for people steering agents—not a runtime system prompt.

## Contents

- [Delegation](#delegation)
- [Alignment and Framing](#alignment-and-framing)
- [Prompting and Context Hygiene](#prompting-and-context-hygiene)
- [Feedback and Verification Loops](#feedback-and-verification-loops)
- [Session Continuity and Voice](#session-continuity-and-voice)
- [Frontier Model Craft](#frontier-model-craft)

## Delegation

### 1. Give every delegated session a clear name and bounded job

Do not treat an agent session as an anonymous dumping ground for unrelated requests. When you do split work across separate sessions or parallel workers, assign a concrete job name (`migration-auditor`, `css-verifier`, `api-contract-author`) and a single bounded deliverable with explicit file ownership rather than permanent org-chart roles.

**Operator takeaway:** One named, bounded deliverable per session prevents scope creep, simplifies handoffs, and makes failures immediately attributable.

### 2. Default to one capable agent loading skills on demand; split only for isolation

A single capable agent that loads domain skills and context on demand outperforms fixed org-chart specialist handoffs on coupled work—avoiding duplicate file lookups, fragmented context, and coordination tax. Split into a separate session or sub-agent only when isolation earns its cost: read-only exploration that would pollute main context, strictly disjoint parallel writes, or author-independent final verification.

**Operator takeaway:** Keep coupled work in one main loop with on-demand skills; use fresh contexts specifically for parallel disjoint tracks or independent final verification so the author does not grade high-risk work alone.

### 3. Delegate research instead of doing it yourself

When you need to inspect unfamiliar modules, trace call graphs, compare library APIs, or read primary documentation, dispatch an agent to gather grounded findings (`path:line`, verbatim outputs, official URLs) rather than manually hunting through tabs and files yourself.

**Operator takeaway:** Spend human attention on judgment calls and tradeoffs while agents handle exhaustive read-only reconnaissance.

### 4. Use swarms only when work can actually run in parallel

Multi-agent swarms add coordination overhead and context cost. Spawn parallel workers only when the work decomposes into genuinely independent slices with disjoint write boundaries (separate modules, tests, or divergent prototypes); keep tightly coupled sequential steps in a single thread.

**Operator takeaway:** Parallelize independent tracks and divergent explorations; serialize dependent critical paths.

## Alignment and Framing

### 5. Make agents restate ambiguous or high-risk tasks before execution

Before ambiguous, open-ended, or high-risk work begins, ask the agent to restate the goal, boundaries, constraints, and observable exit criteria in its own words (skip restatements when the brief and acceptance criteria are already explicit and unambiguous). Hidden misunderstandings are cheap to catch in three lines of prose and expensive to unwind after twenty edited files.

**Operator takeaway:** Treat a crisp restatement—goal, context, boundaries, done-when—as the entry gate for ambiguous or high-risk changes, not boilerplate for clear specs.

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

When an agent cuts corners, rationalizes a partial fix, or delivers sloppy work, do not accept mediocrity or vent aimlessly. If work looks shallow rather than careless, check whether raising the runtime reasoning-effort level fixes it before escalating prompt tone; when standards genuinely slip, deliver calm, direct, uncompromising feedback naming the exact defect, rejecting weak excuses, stating the required engineering bar, and insisting on root-cause resolution.

**Operator takeaway:** Firm, specific, unemotional pushback consistently snaps agents out of sycophantic shortcuts into rigorous engineering.

### 13. Scope feedback tightly — or replace a drifting agent with a fresh one

When correcting an active agent, target the exact line, invariant, or behavior that missed the mark. If a long session has accumulated contradictory attempts, sunk-cost bias, or context rot, stop arguing with the thread: capture the verified state and the rejected approaches in a short handoff note and launch a fresh agent. Clearing is also worth it between unrelated tasks, after two failed corrections of the same mistake, and before building from a finished spec. Only you can clear a session, so do not put these resets into the agent's instructions.

**Operator takeaway:** Narrow feedback fixes isolated mistakes; a fresh context fixes systemic drift faster than ten corrective turns.

## Feedback and Verification Loops

### 14. Ask for explicit status updates on long human-steered runs

During multi-hour or human-steered background programs, request structured checkpoints: what is verified done, what is currently in flight, what remains, and what is blocked. Avoid interrupting short, bounded runs with mid-flight status pauses when a deterministic final gate and closeout report suffice.

**Operator takeaway:** Short, factual status snapshots keep long multi-phase programs steerable without interrupting bounded tasks.

### 15. Run 1:1 check-ins on multi-phase programs

For multi-hour efforts or recurring workflows, pause between major phases for a brief 1:1 check-in: ask what friction the agent is hitting, which constraints feel ambiguous, and what tool or workflow bottleneck is slowing it down. Fix the underlying workflow friction before continuing, rather than adding mid-flight review pauses inside bounded runs where a final completion gate plus structured friction report works better.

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

## Frontier Model Craft

Portable operator habits distilled from field practice and upstream guidance such as the [Opus 5.6 operator playbook](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/) (read upstream directly for model-specific benchmarks and examples).

### 21. Hand frontier models the full problem plus a measurable scorer

Stop micromanaging step-by-step recipes when a frontier model can plan directly against a clear objective. Give it the complete outcome, hard constraints, and a deterministic scorer or pass/fail gate—and explicitly disambiguate execution budgets up front (for example, real-time `60fps` interactive rendering versus an offline quality-first render) so it never optimizes the wrong paradigm.

**Operator takeaway:** Outcome plus measurable scorer beats brittle micro-instructions; always lock real-time versus offline budgets upfront.

### 22. Attach raw drawings, screenshots, and marked-up diffs directly

Hand agents raw visual inputs—sketches, wireframes, style tiles, live screenshots, or marked-up regions—instead of translating them into lossy prose. Ask *"what doesn't match up?"* across sources before implementation begins, and anchor mid-flight visual edits with *"preserve unmarked; keep the same pass list"* so localized fixes never trigger unintended redesigns.

**Operator takeaway:** Raw visual ground truth plus explicit contradiction checks and preservation boundaries prevent drift and surprise rewrites.

### 23. Pre-specify control schemes and interaction thresholds in a Feature Map

Before asking an agent to build, playtest, or verify a screen-driven app or game, capture exact control schemes, keybindings, pointer/gamepad mappings, deadzones, stable selectors, and observable end-state proofs in a repo-local Feature Map (see [tasks/build-run-verification-skill/README.md](../tasks/build-run-verification-skill/README.md)). Update the Feature Map only for intentional drift—never to mask a regression.

**Operator takeaway:** Explicit controls and interaction thresholds turn vague UI or gameplay checks into repeatable, stateless verification loops.

### 24. Treat the first visual or game pass as a draft and budget verification depth

Expect the first working scene, UI, or prototype to be a rough vertical pass rather than the final deliverable. Run a bounded loop—render, zoom, play, dispatch a fresh-context picky reviewer, and keep polish revisions only when they win a blind A/B baseline comparison (see [tasks/iterate-visual-craft/README.md](../tasks/iterate-visual-craft/README.md))—while explicitly budgeting verification depth on routine code edits so conscientious models do not over-test trivial changes.

**Operator takeaway:** Pair bounded fresh-subagent visual critique with proportionate test budgeting so rigor goes where visual or functional risk actually lives.

### 25. Audit stale prose rules as models improve and expect independent peer thinking

Rules written to patch older model quirks (such as legacy terse-output hacks or rigid micro-checklists) actively degrade newer frontier models; audit and prune stale prompt rules regularly as models advance. In multi-agent workflows, instruct peer agents to think independently—evaluating colleague objections against primary evidence and written repository rules rather than blindly deferring or asking for redundant bot permissions.

**Operator takeaway:** Prune obsolete workaround prose on every major model upgrade, and reward evidence-backed independent judgment across peer agents.
