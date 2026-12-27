## Parameters

- `TARGET_SCOPE`: `current-repository` (`current-repository` or explicit module, service, or file path)
- `PROPERTY`: `auto-select-highest-risk-invariant` (`auto-select-highest-risk-invariant` or explicit invariant/race/safety property)
- `MODE`: `create` (`create` | `maintain`)
- `OUTPUT_MODE`: `apply` (`apply` | `read-only`)

## Prompt

Create or maintain a reproducible formal verification check and cold-runnable repo-local verification skill/guide for `TARGET_SCOPE` and `PROPERTY`, honoring `MODE` and `OUTPUT_MODE`. Unlike unit tests that check hand-picked cases, formal verification checks every case in a stated scope: every step ordering in a model, every input up to a bound, or every input.

- When `MODE` is `create`, find the highest-consequence property that tests rarely reach, verify it with the lowest-cost suitable tool, author a cold-runnable repo-local verification skill/guide, and prove it catches a deliberate break before reporting.
- When `MODE` is `maintain`, reconcile existing verification checks with code changes since the recorded sync commit, separate verification drift from real product bugs, re-prove failure detection, and update the verification skill/guide without modifying product code.
- Under `OUTPUT_MODE: apply`, edit only verification files (models, harnesses, property files, and the repo-local verification skill/guide) and leave product code untouched unless the user asks otherwise. Under `OUTPUT_MODE: read-only`, perform discovery, execution of existing checks, drift analysis, and design reporting without modifying tracked files.

### Quality Bars (Both Modes)

1. **True to the code:** Every part of the model, harness, or proof points to code a reviewer can open. What verification treats as one indivisible step matches one indivisible step in the code, using real names from the repository.
2. **Able to fail:** A check never seen failing proves nothing. Show each property failing on a deliberate broken variant of the code it guards (such as a removed check or a reordered step).
3. **Findings stay findings:** When the current code breaks the property, report it with the counterexample in the code's terms. Do not weaken the property or model to force a pass, and do not change product code unless asked.
4. **Honest about scope:** State what is verified, under which bounds and assumptions, and what is left out. A pass covers the model or bound, not the whole system.
5. **Readable without the tool:** State the property and the harm in one plain sentence each. Narrate any counterexample as a short sequence of steps in the code's own words so the user can act without learning the verification language.
6. **Cheap to rerun:** Provide one command, a reproducible tool version, and a runtime short enough that the next agent runs it on every relevant change.
7. **Kept in step with the code:** Record which files and functions each check covers and the sync commit where you last confirmed accuracy. Move the sync commit forward only after confirming the verification describes the code at the new commit.

### MODE: create

1. **Choose the target from the code:** Inspect `TARGET_SCOPE` first and ask the user only what cannot be observed. If `TARGET_SCOPE` or `PROPERTY` names an area, invariant, or bug, start there. Otherwise pick the strongest promise the code makes where a break harms users and tests rarely reach the breaking case (concurrency, retries, state machines, parsers, unsafe code), not the target that is easiest to verify.
2. **Let the question choose the tool:** Pick the lowest-cost reproducible verifier that answers the question and that the repository's developers can install and run, and explain the choice:
   - Event ordering over a small model of the design: use a model checker (TLA+ is the default in any language).
   - Code behavior for every input (memory safety, overflow, data-structure invariants): use a code-level or SMT-backed verifier that runs directly on the code.
   - Properties that hold at every size where a bound is insufficient: use a proof assistant.
   - Languages without a runnable verifier: say so explicitly and test the real code with generated property-based inputs rather than a hand model of the function.
3. **Author the repo-local verification skill/guide:** Write a project-local skill with frontmatter naming the verified area and when to use it (without frontmatter, skill discovery will not register it). From that skill alone, an agent reading it cold mid-change should be able to tell whether a change touches verified code, run the check, distinguish a real bug from a modeling error, and update verification for an intended change. Include the coverage map, sync commit, real repository commands, paths, and nouns, with zero placeholders. For TLA+ models, direct the reader to summarize counterexamples as the shortest plain-language trace and passing runs as state transitions (referencing any installed statechart or trace-summary skill by name without hardcoding its volatile flags or paths).
4. **Prove it before handoff:** Under `apply`, follow the generated skill once cold on a scratch change that breaks the property in real code and confirm it catches the break. Drop the scratch change and confirm the check returns to its baseline (passing, or failing only on findings you will report). If the skill misses the break or a step fails to run, fix the skill or verification rather than the scratch change.
5. **Hand off:** Report what you verified, the tool chosen and why, bounds and assumptions, plain-language findings, how to run the check, and what it does not cover. Suggest a second target only if you found a close one, and note that `MODE: maintain` brings verification back in line after changes that skipped rechecking.

### MODE: maintain

Assign each check one outcome: `in sync` (no relevant change since sync commit and check passes), `updated` (code changed, verification updated to match, and check passes), `bug` (verification matches current code and the code breaks the property), or `blocked` (could not reconcile or run, with exact reason). A check can be both `updated` and `bug`.

1. **Find existing checks:** Locate project-local verification skills/guides by what they do (running a model checker, prover, or code-level verifier against named code), or inspect the check named by `TARGET_SCOPE` and `PROPERTY`. Collect the property, covered code, bounds and assumptions, run command, and recorded sync commit. If no verification skill exists, stop and direct the user to `MODE: create`. If no sync commit is recorded, use the last commit that changed the verification files and state that you did.
2. **Run as-is first:** Run each check unchanged and record the result. A pass only shows the old description still holds; a failure can be drift or a bug. Defer the verdict until step 5.
3. **Read every change to covered code:** Diff covered files from the sync commit to current HEAD and read each commit message. Track moved, renamed, or split covered functions, and inspect new code that touches the guarded state (such as new functions writing the same fields). Classify each change against the model or harness rather than the commit message:
   - `no effect`: formatting, comments, or uncovered paths that do not alter what verification describes.
   - `verification drifted`: an indivisible step split into two, a branch was added or removed, a check moved, a new path reaches guarded state, or a value range changed; update the model or harness.
   - `promise intentionally changed`: the change alters what the code promises with evidence in doc comments, tests, changelog, or commit messages; update the property and cite that evidence.
   - `potential bug`: the code changed with no evidence the promise changed; treat a subsequent failure as a bug candidate.
4. **Update from the code before rerunning:** Under `apply`, update the model or harness directly from the real code before rerunning, aligning each changed part and indivisible step with code a reviewer can open rather than shaping it to pass. Update a property only for an intentional promise change, recording old wording, new wording, and cited evidence. Keep existing bounds unless the change invalidates them, and report any bound reduction explicitly.
5. **Rerun and judge each result:**
   - **Pass:** Prove the updated check can still fail by introducing a deliberate break against the guarded code (such as removing a new check or reordering a new step), confirm it catches the break, then drop the break.
   - **Fail:** Replay the counterexample step by step against real code. If a step cannot happen in code, fix the modeling error and note what was wrong. If every step can happen, it is a bug: name the introducing commit, narrate the counterexample steps in the code's words, state the harm in one sentence, and optionally include a cheap reproduction or test in the report as evidence without committing it to product code.
6. **Update the verify skill and report:** Under `apply`, update covered code, commands, bounds, assumptions, and the sync commit (advance the sync commit only for verified checks—never for a `blocked` check, and note that in the report). Follow the updated skill once cold to confirm every step runs, and keep verification updates in their own change separate from any product fix. Report per check: outcome and commits read; each verification change and reason (code shape drift or intentional promise change with evidence); rerun result and the break used to verify failure detection; each bug in plain words (steps, harm, introducing commit); explicit drift-vs-bug verdicts (calling out when a prior pass ran on a stale description); and uncovered gaps including new code that should be covered.
