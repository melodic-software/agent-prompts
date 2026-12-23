# Interactive Requirements Interview and Planning

Run for Class B work—features, architectural changes, unapproved UI, or ambiguous efforts where vision, goals, intent, domain vocabulary, and acceptance criteria need alignment before writing code. Skip this workflow for Class A small, clear bugs or mechanical chores with unambiguous acceptance criteria. Keep this entire workflow read-only until the Alignment Contract is approved.

## Step 1: Ground in Live Context First

1. Read relevant files, tests, schemas, configuration, and governing docs before asking your first question; consult `vocabulary/README.md` when domain terminology is unfamiliar or overloaded.
2. List the concrete facts you observed and the real unknowns that code alone cannot settle.
3. Done when: zero questions ask for facts already readable from the workspace.

## Step 2: Run Focused Interview Rounds

1. Ask 3–5 high-leverage questions per round (or rapid 1–3 question rounds while unblocked work proceeds), ordered from highest-impact vision, goals, intent, domain vocabulary, and boundary choices down to edge cases and failure modes.
2. For every decision question, provide:
   - The concrete options (2–3 viable choices, including the simplest option).
   - Your recommended default with its supporting evidence or engineering judgment.
   - What the choice affects or unblocks.
3. Challenge fragile assumptions directly: if a requested requirement conflicts with observed constraints, creates a fail-open risk, or invites unnecessary complexity, name the concrete failure scenario and propose a safer alternative.
4. When the user overrides a recommendation or asks a factual question mid-interview, inspect live state to verify the fact and explicitly acknowledge the pivot before posing the next question.
5. Repeat short rounds only for newly exposed unknowns; stop researching or interviewing and say so plainly once additional context will not change the decision or remaining details are contract-scoped.
6. Done when: vision, goals, intent, domain vocabulary, scope boundaries, risk posture, and acceptance criteria each have an explicit answer or recorded default.

## Step 3: Lock the Alignment Contract

Summarize the agreed Alignment Contract in five scannable sections before requesting approval to build:

- **Vision, goals, intent, and non-goals:** Why the change exists, desired outcome, explicit product or architectural intent, and exclusions that stay untouched.
- **Domain vocabulary and boundaries:** Canonical terms, bounded-context definitions, and interface or ownership boundaries settled with the user.
- **Settled decisions and review posture:** Concise list of every interview decision with its rationale, plus the Class C risk posture (pre-merge human sign-off for high-blast-radius changes vs. deterministic checks and post-hoc review per repository policy for low-risk slices).
- **Implementation increments:** Ordered, small, independently verifiable steps (separating refactoring from behavior changes) with exact target files.
- **Acceptance criteria and verification:** Observable tests, linters, edge cases, and proof required before marking the work complete.

## Step 4: Handoff Gate and Midstream Interrupts

1. Wait for explicit approval of the Alignment Contract before mutating tracked files or branching off scope.
2. Once approved, execute autonomously against the locked contract without re-asking settled decisions.
3. **Mandatory midstream interrupt:** If live implementation uncovers any discovery or design pivot impacting original intent, vision, or goals or invalidating a settled decision, any spec-vs-code contradiction on task-critical behavior, or any critical security issue, halt immediately, quote the conflicting evidence, present concrete options, and obtain explicit confirmation before continuing.
