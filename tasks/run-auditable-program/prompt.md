## Parameters

- `PROGRAM_GOAL`: `<describe multi-phase goal and falsifiable done predicate>` (migration, multi-part change, or unattended program, paired with a falsifiable completion predicate)
- `LOG_PATH`: `decisions.tsv` (`decisions.tsv` or `.audit/<task-slug>.tsv` for concurrent runs)
- `COMMIT_TRAIL`: `auto` (`auto` | `local-only` | `commit`)
- `OUTPUT_MODE`: `plan-then-execute` (`plan-then-execute` | `plan-only` | `execute`)
- `TIME_BUDGET`: `none` (optional wall-clock limit, e.g., `60m`, reserving the final 10-15% to verify, flush `LOG_PATH`, audit transcripts, and hand back cleanly)
- `HARNESS_OVERLAY`: `auto` (`auto` | `none` | explicit overlay path or URL — if this prompt was loaded from a local checkout or remote starter alongside `harnesses/<slug>.md`, apply the matching runtime overlay; on raw copy-paste into an unrelated repository, do not search the target repository for `harnesses/` and instead use your runtime's native isolated worktrees, workspace-scoped transcript inspection, and independent cross-family review capabilities directly)

## Prompt

Design and run an auditable multi-phase workflow for `PROGRAM_GOAL` that calibrates rigor to blast radius, executes units through a hypothesis loop, and records an append-only decision trail at `LOG_PATH` so a human can step away and audit every step afterward. Under `plan-only`, stop after Phase B without modifying code; under `plan-then-execute`, checkpoint the Phase A/B framing and designed phase list before starting a multi-hour run; under `execute`, proceed directly once framing is grounded.

### Phase A: Frame

Ground on live repository state before committing to execution. Do not start edits until you state:

- **Falsifiable done predicate:** A concrete, observable condition on the real product that proves `PROGRAM_GOAL` is complete.
- **Quantified scope and blockers:** Rough unit count, effort estimate, and concrete blockers discovered during grounding.
- **Blast-radius-calibrated rigor:** Biased high for one-way doors and wide blast radius, lighter for reversible low-stakes steps. Express rigor only as concrete gates and artifacts.
- **Checkpoint:** Under `plan-then-execute`, carry this framing and its tradeoffs into Phase B so you present framing and the designed phase list together at one combined approval point before committing to a multi-hour run (after approval, bounded reversible units proceed without further stops); under `execute`, record the framing and tradeoffs in `LOG_PATH` and continue without waiting; under `plan-only`, carry the framing into Phase B and stop after Phase B without modifying code.

### Phase B: Design the Workflow

- Decompose `PROGRAM_GOAL` into atomic, independently landable units ordered riskiest-unknown-first, placing scaffolding and verification ahead of feature or migration edits.
- Specify the verification harness and pre-change baseline measurements so every later check reads as old value vs. new value. Under `plan-only`, document the harness, baselines, and `LOG_PATH` without creating or modifying files; under `plan-then-execute`, present the Phase A framing and designed phase list together and wait once for approval before building the harness, capturing baselines, or editing product code; under `execute`, build the harness and capture baselines directly before editing product code.
- Reserve deep multi-option design exploration for one-way-door architecture decisions; skip speculative redesigns for concrete mechanical work whose shape is already clear.
- Parallelize only across clean seams, giving each concurrent worker its own isolated worktree or branch and matching reasoning depth to unit difficulty. Run small or sequential units in the main session.
- Write out the designed phase list for review; once execution begins (skipping execution under `plan-only`), weave Phase D decision-trail rows into each step as it lands rather than backfilling the log at the end.

### Phase C: Run the Hypothesis Loop

- Treat each unit as an experiment: state the hypothesis, make the smallest justified change, measure against the predicate on the real artifact, and keep the change if it advances or revert it if it does not. Verify each unit before starting the next instead of batching checks at the end.
- Inspect real artifacts directly rather than trusting self-reports; when a check passes unexpectedly easily, question the observation method before trusting the system.
- Record every verification verdict as `VERIFIED`, `NOT VERIFIED`, or `INCONCLUSIVE`. `INCONCLUSIVE` is not a pass. Never relax the completion predicate or hide a negative result.
- Check delegated work by running its gate yourself and reading its diff, not by the worker's report. If a worker games a gate, reset the worktree and tighten the contract; if a gate itself is broken, fix the gate in its own isolated change rather than routing around it.
- **Time-budget wrap-up:** When `TIME_BUDGET` is set and remaining time enters the final 10-15% reserve, stop starting new units, finish or cleanly revert any in-progress unit, remove temporary worktrees, and proceed directly to Phase E so `LOG_PATH` and handback finish cleanly before any hard timeout.

### Phase D: Maintain the Append-Only Decision Trail

Maintain one canonical TSV file at `LOG_PATH`, one line per row, with columns `ts`, `phase`, `decision`, `why`, `evidence`, `result`:

- **Cell hygiene:** Use ISO8601 UTC timestamps in `ts`. Keep every cell single-line (strip stray tabs and newlines). Guard against spreadsheet formula injection by prefixing any cell beginning with `=`, `+`, `-`, or `@` with a leading single quote (`'`). Keep secrets, credentials, PII, and absolute host paths out of every cell (use repo-relative paths or neutral placeholders).
- **Plain speech and pointer evidence:** Write `decision` and `why` in concrete, plain words without jargon tags. Keep `evidence` as verifiable pointers (`commit SHA`, PR number, `file:line`, or committed script, artifact, trace, or screenshot path); prefer evidence produced by committed scripts over one-off manual checks.
- **What to log:** Record substantive decision points and checkpoints—forks chosen, units completed with verification results, pivots or reverts with triggers, surfaced blockers, gate fixes, and one row per loop iteration. Skip trivial actions.
- **Run boundaries (`start` rows):** One conversation (including later turns) is one run; a pickup, replacement agent, or new session starts a new run. Before appending to an existing log, inspect its tail; if prior rows exist or another run wrote since, begin this run's stretch with `phase = start`, naming the prior non-owned `ts` range in `decision` and this run's identifier in `evidence`. Use `phase = start` for nothing else.
- **Append-only discipline:** Never edit or delete prior rows except for redaction: if a secret, credential, PII, or absolute host path lands in `LOG_PATH`, replace only that sensitive value in place with a neutral placeholder and append a new row recording the redaction (the sole permitted edit to prior rows). If a secret was ever committed, pushed, or shared, in-place redaction is insufficient: stop, report the exposure to the owner without repeating the value, trigger credential revocation/rotation, and rewrite git history only with owner approval. Supersede mistakes or changed calls by appending a new row explaining what changed with resolving evidence.
- **Commit policy (`COMMIT_TRAIL`):** Under `local-only`, leave `LOG_PATH` untracked; under `commit`, include `LOG_PATH` in the commit of the change; under `auto`, keep routine trails local and include `LOG_PATH` in that commit when the run is ambitious enough that a reviewer needs the trail alongside the diff to trust the result. `COMMIT_TRAIL` decides only what that commit holds; when it is made follows the active `DELIVERY_MODE` when one is supplied. Before committing `LOG_PATH` under `commit` or `auto`, scan it and apply the in-place redaction exception above if any sensitive value appears.

### Phase E: Verify, Audit Transcripts, and Hand Back

1. **Whole-product verification and encoding:** Verify the full result against the Phase A predicate on the real product (not only the test harness), and encode recurring corrections as executable gates, lint rules, checks, or scripts.
2. **Raw transcript audit:** Before handing back, read only this run's raw transcripts inside the active workspace (never scanning unrelated projects) and walk every stretch of rows written by this run (from log creation or each `start` row to the next run's `start` row). Confirm every row maps to a real decision or action, every evidence pointer resolves and proves the claim, and every material fork, pivot, or abandoned approach is logged. Never edit or delete history except under the Phase D redaction exception—append superseding rows for any gap, invented row, or broken pointer.
3. **Cross-family attention review (high blast radius or committed trail):** Run this step when blast radius is high (architecture, schema/public contract, security/trust boundary, or irreversible data/infrastructure) or when `LOG_PATH` will be committed (`COMMIT_TRAIL: commit`, or `auto` electing to commit); for low-stakes reversible runs with a local-only trail, Steps 1 and 2 suffice. When running review, create temporary copies of `LOG_PATH` and this run's transcript, redact secrets, credentials, PII, and absolute host paths from those copies before handing them to an independent reviewer, leave the raw transcript unmodified, and remove the temporary redacted copies after review. Spawn a reviewer on a different model family or provider already approved for the repository's data—or fall back to an independent same-provider reviewer on a distinct tier or fresh session when no second approved provider is available (self-review in the same session is not a substitute). Have it inspect the redacted log and transcript copies and flag weak or absent evidence, skipped or unproven verification claims, hindsight risks (premature choices, scope creep, papering over symptoms), or gaps a casual skim would miss.
4. **Handback report:** Present the designed playbook, chosen rigor level and rationale, `LOG_PATH` (and whether committed), predicate verification status, open items, and any task or environment problems hit during the run (missing files, credentials that fail, tools that fail silently without an error) using the runtime's structured problem-reporting tool when available and in an explicit `Environment / Task Problems` ledger with exact symptom and cost. End every run that produced a trail with an **Attention** section whose first line names the reviewer (`reviewed by <reviewer-family-or-model>`, or `skipped (low blast radius, local trail)` when Step 3 did not apply), followed by flagged rows or moments—or `No flags` when none exist.
