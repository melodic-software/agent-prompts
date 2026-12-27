# Debugging, Root-Cause Isolation, and Loop Recovery

Run when investigating a bug, failing check, flaky test, or stalled retry loop.

## Step 1: Stop Retrying and Capture Raw Evidence

1. Halt repeated identical retries immediately after a failure repeats.
2. Read the complete raw error message, exit code, stack trace, or failing assertion directly from tool output or logs.
3. Suspect the observation method or test harness before blaming the system: confirm branch, working directory, runtime version, sandbox constraints, and measurement validity so environment or harness drift is ruled out first.
4. Inspect live state before repeating any side-effecting command so recovery stays idempotent.
5. Done when: the exact failing symptom, command, and environment state are recorded verbatim.

## Step 2: Reproduce Deterministically

1. Construct the smallest isolated command or test that reproduces the failure reliably.
2. If intermittent, run targeted repetitions and log the pass/fail ratio and variance trigger (timing, concurrency, port contention, clock boundary, or stale cache).
3. If non-reproducible, emit `UNVERIFIED:` listing exact conditions tested and what missing log or access blocks reproduction.
4. Done when: the failure reproduces on demand or the exact reproduction blocker is documented.

## Step 3: Isolate the Root Cause

1. Trace the failing execution path in live code and cite exact `path:line` evidence for each causal step.
2. Separate proven cause from hypotheses; test one hypothesis at a time. Revert any failed or flat-progress patch back to the last green state before trying the next hypothesis rather than stacking quick fixes. When two or more fixes sharing one assumption fail the same gate, stop patching—write the shared premise in one sentence and run an observation that falsifies it before attempting another fix.
3. Match forensics to live vs. captured evidence: for live symptoms, capture CPU profiles, heap snapshots, or traces directly to prove mechanisms; for already-captured raw traces or heap dumps, transform them into a queryable table (such as SQLite) before reading. Map hot frames and GC retainer chains to resolved `file:symbol:line`, and never claim unresolved frames as confirmed root causes.
4. Classify the fault accurately before editing: production bug, test/assertion defect, stale cache/fixture, config mismatch, or environment/permission refusal. For flaky tests, judge which invariant the test guards and whether equivalent deterministic coverage already exists before deciding to fix, replace at a lower layer, or delete it.
5. Done when: the root cause is proven at `path:line` with no competing unexplained symptoms.

## Step 4: Apply Minimal Fix and Prove Recovery

1. Write a failing-first test capturing the concrete failing input or boundary condition (confirm red).
2. Apply the minimal fix to the proven root cause.
3. Run the targeted test, related suite, and linters; emit `Verification:` with verbatim output.
4. For timing or flake fixes, stress-verify determinism across repeated consecutive, parallel, and shuffled-order runs (never trusting one lucky rerun) and report exact run count and pass/fail ratio; delete a flaky test outright only when equivalent deterministic coverage of the same invariant is confirmed.
