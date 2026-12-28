# Debugging, Root-Cause Isolation, and Loop Recovery

Run when investigating a bug, failing check, flaky test, or stalled retry loop.

## Step 1: Stop Retrying and Capture Raw Evidence

1. Halt repeated identical retries immediately after a failure repeats.
2. Read the complete raw error message, exit code, stack trace, or failing assertion directly from tool output or logs.
3. Suspect the observation method or test harness before blaming the system: confirm branch, working directory, runtime version, sandbox constraints, and measurement validity first.
4. Inspect live state before repeating any side-effecting command so recovery stays idempotent.
5. Done when: the exact failing symptom, command, and environment state are recorded verbatim.

## Step 2: Reproduce Deterministically

1. Construct the smallest isolated command or test that reproduces the failure reliably.
2. If intermittent, run targeted repetitions and log pass/fail ratio and variance trigger (timing, concurrency, port contention, clock boundary, stale cache); if non-reproducible, emit `UNVERIFIED:` with tested conditions and missing access.
3. Done when: the failure reproduces on demand or the exact reproduction blocker is documented.

## Step 3: Isolate the Root Cause

1. Trace the failing execution path in live code citing exact `path:line` evidence for each causal step.
2. Separate proven cause from hypotheses and test one hypothesis at a time. Revert any failed or flat-progress patch back to the last green state rather than stacking quick fixes. When two or more fixes sharing one assumption fail the same gate, stop patching—write the shared premise in one sentence and run an observation that falsifies it before attempting another fix.
3. Match forensics to evidence: capture live CPU profiles, heap snapshots, or traces for live symptoms; analyze already-captured traces or heap dumps, querying large ones (for example, from a SQLite table) instead of reading them raw, mapping frames to resolved `file:symbol:line` and never claiming unresolved frames as confirmed causes.
4. Classify the fault before editing (production bug, test/assertion defect, stale cache/fixture, config mismatch, or environment/permission refusal).
5. Done when: the root cause is proven at `path:line`, or by the exact output that shows it for a cache, environment, or permission fault, with no competing unexplained symptoms.

## Step 4: Apply Minimal Fix and Prove Recovery

1. Write a failing-first test capturing the failing boundary condition (confirm red), apply the minimal fix, and run the targeted test, related suite, and linters (`Verification:` with commands, exit codes, and counts).
2. For timing or flake fixes, stress-verify determinism across repeated consecutive, parallel, and shuffled-order runs and report exact run count and pass/fail ratio; delete a flaky test only when equivalent deterministic coverage of the same invariant is confirmed.
