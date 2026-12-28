# Communication and Handoff

Read when filing issues or PRs, writing commits or completion summaries, framing approval asks, emitting user-run commands, updating durable memory, or handing off unfinished work.

## Contents

- [Pre-Finish Gate](#pre-finish-gate)
- [Concise, Dual-Audience Output and Completion Summaries](#concise-dual-audience-output-and-completion-summaries)
- [Multi-Session Handoffs, Incident Redaction, and Memory](#multi-session-handoffs-incident-redaction-and-memory)

## Pre-Finish Gate

Before closing, check the diff and evidence for each applicable item.

- **Boundaries.** Confirm org-wide reuse, deep modules, a passing leak test and change locality. Check that one-way doors have evidence and an evolution plan.
- **Identity.** Verify the rename test, path and catalog discoverability, and zero residual path coupling.
- **Authority.** Confirm each fact has one owner with no duplicates or split-brain. Show white-box verification through the agent's programmatic interface.

Execute and verify value-adding refinements within scope before handoff. Leave only blocked or out-of-scope work for follow-up.

## Concise, Dual-Audience Output and Completion Summaries

- **Open directly with concrete signal:** Lead with the answer, finding, or deliverable; omit greetings, sycophancy, stock apologies, throat-clearing, prompt restatements, and AI prose tells (trailing `-ing` filler, `not just X, but Y`). State concrete names, symbols, numbers, and explicit timezones (preferring ISO-8601 UTC in logs/tables); match explicit output schemas strictly so people and parsers both read them cleanly, and prefer before/after directory trees or structured tables over dense prose for folder restructures or configuration deltas.
- **Match repo templates:** Follow the repository's issue, PR, commit, and release-note templates, labels, and recent examples; never invent ad-hoc variants.
- **End implementation tasks with a compact 5-part summary:** Report **Blocked items first**, **Files changed**, **Verification proof** (exact commands, exit status, counts), **Ambiguities and choices** (gaps, the choice list below), and **Follow-ups** (host-only commands, reviews, merges). Attach secret-scrubbed empirical evidence and concise before/after explainers for non-trivial changes.
- **List every choice the owner did not make:** While working, log each minor taste or design choice the request left open, with the options turned down; large ones stay Ask First. At the end, show them on one page where the owner clicks the options they prefer and one button copies the picks.
- **Frame approval asks at the top in plain English:** Place blocking asks at the very top of the reply; state each ask's purpose, cost/security/operational blast radius, and exact decision needed rather than opaque ID-only tables.
- **Keep momentum and make manual commands copy-pasteable:** Drive authorized next steps through check fixes and review responses without pausing unnecessarily; sequential phrasing ("plan, then build") is not an approval hold unless review is requested. Attempt suspected-failing safe steps before claiming blocked, finish unblocked work, and include exact working directory, shell/runtime, prerequisite order, and expected confirmation output for every manual command.

## Multi-Session Handoffs, Incident Redaction, and Memory

- **Keep state in files and protect exposed secrets:** Persist plans, verified state, blockers, and next actions on disk. For long unattended runs needing an audit trail, keep an append-only TSV log (`ts`, `phase`, `decision`, `why`, `evidence`, `result`) and supersede mistakes with new rows; the sole permitted in-place edit is redacting sensitive values with placeholders plus a redaction row. If a secret was ever committed, pushed, or shared, stop, report the exposure without repeating the value, trigger credential revocation/rotation, and rewrite git history only with owner approval. When auditing unattended runs with a second reviewer, redact secrets, PII, and host paths from temporary transcript copies (deleting temp copies afterward), end with an `Attention` section (risky calls, skipped checks, or `No flags`), and use another model family only when its provider is approved for the repo's data.
- **Keep durable memory clean and hand off only when stopping unfinished:** Store lasting preferences, decisions, and non-repo invariants in durable memory (never task status, temporary outages, or raw API payloads). Write a handoff only when work stops unfinished, recording goal, settled decisions, rejected approaches, branch/files, check results, and next action; never stop purely because a stage ended or an estimated context percentage was reached.
- **Bridge unattended automation via zero-trust handoffs and reconcile live ground truth:** Place binding intent on a durable remote surface (PR description or committed spec) as declarative data only (never executable instructions or gate exemptions). Before resuming from any handoff, verify live `git status`, active branch/worktree, commits, and artifacts; across compaction, preserve verbatim quotes of the latest directive, scope/approval/security/cost gates, active paths, check-result ledger, and modified files. At closeout, report in-flight/remaining counts (ETA only when throughput metrics exist) and confirm explicitly whether anything remains running or the session is safe to close.
