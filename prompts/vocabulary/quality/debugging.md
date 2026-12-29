# Debugging

## Scientific Debugging Methodology

- Scientific debugging / scientific method (name a cause that fits the facts, predict what a test of it will show, run it, compare, and note the result before the next guess)
- Steps to reproduce, expected result, and actual result (the core of a useful fault report)
- Minimal reproducible example / MRE / MCVE (the smallest setup that still shows the fault; remove parts one by one; if the fault leaves and returns with a part, that part is involved)
- Single-hypothesis testing
- Diagnostic value of evidence / diagnosticity (a finding that fits every explanation favors none, so choose the test whose result would differ from one explanation to the next)
- Binary search fault isolation
- Wolf Fence algorithm
- Automated commit-history regression bisection
- Delta debugging (automated input minimization)
- Differential debugging (working vs. failing comparison)
- Known-good substitution / serial substitution (swap suspected parts one at a time for known good ones; if a swap ends the fault, that part is involved; two bad parts can mask each other)
- Rubber-duck debugging
- Causal-chain walkthroughs
- Conditional breakpoints and watchpoints
- Structured trace logging
- Post-mortem inspection (core dumps, heap snapshots, thread dumps)
- Debug symbols / source maps (files that lead from a released build back to the names and lines of its source code)
- Runtime memory and concurrency sanitizers (ASan, UBSan, TSan, MSan, LSan)
- Record-and-replay / time-travel debugging (one run of a program is recorded, then repeated exactly and stepped through forward or backward)

## Defect Taxonomy

- Bohrbug (deterministic fault)
- Heisenbug (observer- or timing-sensitive fault)
- Mandelbug (complex environment-dependent fault)
- Schroedinbug (latent defect exposed by inspection)
- Aging-related bug (leaks, handle exhaustion, state drift)
- Crash vs. hang (the program ends vs. it still runs but no longer answers)
- Off-by-one error (fencepost)
- Race condition and data race
- Time-of-Check to Time-of-Use / TOCTOU
- Floating-point and rounding drift
- Clock, timezone, DST, and leap-year boundary defects
- Character encoding and normalization defects (mojibake)
- Environment, cache, and configuration drift

## Root-Cause Isolation

- Symptom vs. root-cause separation
- Fault signature (the typical pattern one kind of fault leaves; a clue, not proof: color bands can come from too few color levels or from compression)
- 5 Whys causal inquiry
- Fault Tree Analysis / FTA
- Ishikawa / fishbone diagrams
- Differential diagnosis / process of elimination (list possible causes, likeliest first; rule out any whose unavoidable effects are missing; test the one left, as the list may be incomplete)
- Environment health verification before bug classification
- Baseline regression comparison
- Failing-first regression test pinning
- Consecutive multi-run flake verification

## Debugging Anti-Patterns

- Shotgun debugging anti-pattern
- Blind retry-loop grinding
- Cargo-cult fixes
- Masking races with arbitrary sleeps
