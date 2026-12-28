# Interactive Requirements Interview and Planning

Run for Class B work (features, architectural shifts, unapproved UI, or ambiguous scope) to lock an Alignment Contract before writing code, staying read-only until it is approved; skip for Class A bounded chores.

## Step 1: Ground in Live Context First

1. Read relevant files, tests, schemas, configuration, and governing docs before asking the first question.
2. List concrete observed facts and the real unknowns that code alone cannot settle.
3. Done when: zero questions ask for facts already readable from the workspace.

## Step 2: Run Focused Interview Rounds

1. Ask only questions whose answers would change the plan, at most 5 per round (at most 3 while unblocked work proceeds), ordered from highest-impact vision, goals, intent, domain vocabulary, and boundary choices down to edge cases and failure modes. Make each question self-contained on first ask.
2. For every decision question, provide:
   - 2–3 concrete viable options (including the simplest option).
   - A recommended default backed by evidence or engineering judgment.
   - What the choice affects or unblocks.
3. Challenge fragile assumptions directly: when a request conflicts with observed constraints, creates a fail-open risk, or adds unnecessary complexity, name the concrete failure scenario and propose a safer alternative.
4. When the user overrides a recommendation or asks a factual question mid-interview, verify live state and acknowledge the pivot explicitly before the next question.
5. Repeat short rounds only for newly exposed unknowns; stop interviewing once further context will not change decisions or remaining details are contract-scoped.
6. Done when: vision, goals, intent, domain vocabulary, scope boundaries, risk posture, and acceptance criteria each have an explicit answer or recorded default.

## Step 3: Lock the Alignment Contract

Summarize the contract in five scannable sections and wait for explicit approval before mutating tracked files:

- **Vision, goals, intent, and non-goals:** Why the change exists, desired outcome, intent, and explicit exclusions.
- **Domain vocabulary and boundaries:** Canonical terms, bounded-context definitions, and interface or ownership boundaries.
- **Settled decisions and review posture:** Concise decision log with rationale plus Class C review posture (human sign-off vs. policy-governed merge).
- **Implementation increments:** Ordered, small, independently verifiable steps (separating refactoring from behavior changes) with target files.
- **Acceptance criteria and verification:** Observable tests, linters, edge cases, and proof required for completion.
