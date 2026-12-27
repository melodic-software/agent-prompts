# Debugging

## Scientific Debugging Methodology

- Scientific method debugging (observe, hypothesize, predict, verify)
- Steps to reproduce, expected result, and actual result (the core of a useful fault report)
- Minimal Reproducible Example (MRE / MCVE)
- Single-hypothesis testing
- Binary search fault isolation
- Wolf Fence algorithm
- Automated commit-history regression bisection
- Delta debugging (automated input minimization)
- Differential debugging (working vs. failing comparison)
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
- 5 Whys causal inquiry
- Fault Tree Analysis / FTA
- Ishikawa / fishbone diagrams
- Environment health verification before bug classification
- Baseline regression comparison
- Failing-first regression test pinning
- Consecutive multi-run flake verification

## Debugging Anti-Patterns

- Shotgun debugging anti-pattern
- Blind retry-loop grinding
- Cargo-cult fixes
- Masking races with arbitrary sleeps
