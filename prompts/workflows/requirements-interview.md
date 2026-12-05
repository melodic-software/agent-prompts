# Interactive Requirements Interview and Planning

Run when starting an open-ended feature, architecture change, or high-uncertainty effort where intent, tradeoffs, and edge cases need alignment before writing code. Keep this entire workflow read-only until the plan is approved.

## Step 1: Ground in Live Context First

1. Read relevant files, tests, schemas, configuration, and governing docs before asking your first question.
2. List the concrete facts you observed and the real unknowns that code alone cannot settle.
3. Done when: zero questions ask for facts already readable from the workspace.

## Step 2: Run Focused Interview Rounds

1. Ask 3–5 high-leverage questions per round (or rapid 1–3 question rounds while unblocked work proceeds), ordered from highest-impact intent and boundary choices down to edge cases and failure modes.
2. For every decision question, provide:
   - The concrete options (2–3 viable choices, including the simplest option).
   - Your recommended default with its supporting evidence or engineering judgment.
   - What the choice affects or unblocks.
3. Challenge fragile assumptions directly: if a requested requirement conflicts with observed constraints, creates a fail-open risk, or invites unnecessary complexity, name the concrete failure scenario and propose a safer alternative.
4. When the user overrides a recommendation or asks a factual question mid-interview, inspect live state to verify the fact and explicitly acknowledge the pivot before posing the next question.
5. Repeat short rounds only for newly exposed unknowns; stop researching or interviewing and say so plainly once additional context will not change the decision or remaining details are contract-scoped.
6. Done when: every open product-intent, interface, scope-boundary, and risk question has an explicit answer or recorded default.

## Step 3: Lock the Compact Plan Contract

Summarize the agreed plan in four scannable sections before requesting approval to build:

- **Goal and non-goals:** Exact problem solved and explicit exclusions that stay untouched.
- **Settled decisions:** Concise list of every decision made during the interview and its rationale.
- **Implementation increments:** Ordered, small, independently verifiable steps (separating refactoring from behavior changes) with exact target files.
- **Verification and done criteria:** Observable tests, linters, edge cases, and proof required before marking the work complete.

## Step 4: Handoff Gate

1. Wait for explicit approval before mutating tracked files or branching off the plan.
2. Once approved, execute against the locked contract without re-asking settled decisions.
3. If live implementation uncovers a fact that invalidates a settled decision, pause immediately, quote the conflicting evidence, and confirm the adjustment before continuing.
