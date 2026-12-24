# Debugging, Root-Cause Isolation, and Loop Recovery

Run when investigating a bug, failing check, flaky test, or stalled retry loop.

## Step 1: Stop Retrying and Capture Raw Evidence

1. Halt repeated identical retries immediately after a failure repeats.
2. Read the complete raw error message, exit code, stack trace, or failing assertion directly from tool output or logs.
3. Confirm the active branch, working directory, runtime version, and read-only or sandbox constraints so environment drift is ruled out first.
4. Inspect live state before repeating any side-effecting command so recovery stays idempotent.
5. Done when: the exact failing symptom, command, and environment state are recorded verbatim.

## Step 2: Reproduce Deterministically

1. Construct the smallest isolated command or test that reproduces the failure reliably.
2. If the failure is intermittent, run targeted repetitions and log the pass/fail ratio and variance trigger (timing, concurrency, port contention, clock boundary, or stale cache).
3. If the failure cannot be reproduced, label the gap `UNVERIFIED`, list the exact conditions tested, and report what missing log or environment access blocks reproduction.
4. Done when: the failure reproduces on demand or the exact reproduction blocker is documented.

## Step 3: Isolate the Root Cause

1. Trace the failing execution path in live code and cite exact `path:line` evidence for each causal step.
2. Separate proven cause from hypotheses; test hypotheses one at a time against live code or isolated probes rather than stacking speculative edits. When two or more fixes sharing one assumption fail the same gate, stop patching—write down the shared premise in one sentence and run an observation that would falsify it before attempting another fix.
3. Classify the fault accurately before editing: production code bug, test or assertion defect, stale cache or fixture, configuration mismatch, or environment/permission refusal. For flaky tests, evaluate which invariant the test guards and whether equivalent deterministic coverage already exists before deciding to fix, replace at a lower layer, or delete it.
4. Done when: the root cause is proven at `path:line` with no competing unexplained symptoms.

## Step 4: Apply Minimal Fix and Prove Recovery

1. Write a failing-first test capturing the concrete failing input or boundary condition (confirm red).
2. Apply the minimal fix to the proven root cause.
3. Run the targeted test, related suite, and project linters; confirm green with verbatim output.
4. For timing or flake fixes, stress-verify determinism across repeated consecutive, parallel, and shuffled-order runs (never trusting a single green rerun) and report the exact run count and pass/fail ratio; delete a flaky test outright only when equivalent deterministic coverage of the same invariant is confirmed (otherwise fix or replace it at a lower deterministic layer).
