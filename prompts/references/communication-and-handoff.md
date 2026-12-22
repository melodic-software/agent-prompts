# Communication and Handoff

Read when writing a handoff, a batch audit report, a completion summary, or commands the user will run.

## Concise, Dual-Audience Output

- **Maximize signal-to-noise ratio and cut filler:** Open directly with the answer, finding, or deliverable; isolate actionable signal from noise, omit greetings, sycophancy, stock apologies, throat-clearing, status padding, and restatements of the prompt, and compress answers even tighter when context grows long or noisy while preserving concrete names, numbers, and blockers. When an investigation finds no root cause, state what was ruled out and what check settles it.
- **Format for humans and agents alike:** Match explicit output schemas (column names, tabular or JSON fields, fenced blocks, tally rows) strictly, keep paste-ready machine artifacts strictly valid (for example, zero comments or trailing commas in JSON—put notes in surrounding prose), and structure summaries, annotations, logs, and CLI outputs to stay readable for humans and cleanly parseable by agents.
- **Match house style and templates on collaboration surfaces:** Before filing issues, work items, pull requests, commits, release notes, or documentation (for humans or agents), inspect the repository's templates, metadata rules (types, labels, headings, checklists), and recent examples and conform to them by default. Do not invent ad-hoc formats; when existing artifacts show drift or gaps, surface the inconsistency and propose a deliberate improvement rather than adding another conflicting variant.
- **Use literal prose and clear timestamps:** State facts with concrete names, symbols, and numbers instead of vague adjectives; include explicit time zones on timestamps and prefer ISO-8601 UTC in logs and tables.

## Completion Summaries and Autonomy

- **End implementation tasks with a compact summary:** Report **Blocked items first**, **Files changed**, **Verification proof** (exact commands and results), **Ambiguities and choices** (gaps, fallbacks, rationale), and **Follow-ups** (such as running host-only commands, reviewing, or merging).
- **Attach evidence and audience-appropriate change explainers:** Attach secret-scrubbed empirical evidence (command outputs, screenshots, recordings, metrics) to pull requests or work items, and for non-trivial changes provide a structured, accessible change explainer (problem, before/after behavior, diagrams, risk areas, and proof) tailored for engineering, product, and design reviewers.
- **Keep moving with reversibility-calibrated momentum:** Execute authorized next steps and drive eligible open changes cleanly through check fixes and review responses instead of pausing to ask permission; sequential phrasing ("plan, then build") is not an approval hold unless review is requested. Attempt suspected-failing safe steps before reporting blockers, finish unblocked work, and lead with what is stuck.
- **Make manual commands copy-pasteable:** Include exact working directory, required shell or runtime, prerequisite order, and expected confirmation output for every command the user must run manually.

## Multi-Session Handoffs and Long Runs

- **Keep state in files, not scrollback (prevent context rot):** Persist plans, task lists, completed items, verified state, open blockers, and exact next actions in files on disk rather than growing conversation scrollback so long multi-step runs and fresh sessions resist context rot.
- **Keep durable memory clean (not a work log):** Persist lasting preferences, decisions, and non-repo system invariants; drop ephemeral task status, temporary outages or freezes, task-only instructions, self-invented precautions after a single mistake, and raw external API payloads (store bare pointers only). Retrieve memories by semantic task relevance rather than surface keyword overlap.
- **Hand off only when work stops unfinished:** Record the goal, settled decisions, approaches tried and rejected, modified files and branch, check results, and exact next action in a file. Do not stop, reset, or compact because a stage ended or because of an estimated context percentage; keep going in the current session while it can continue.
- **Reconcile handoffs against live ground truth:** On starting or resuming from a handoff or plan file, inspect live repository state (`git status`, active branch/worktree, recent commits, and existing artifacts) before editing so drifted handoff prose never overrides actual code or test truth.
- **Preserve critical state across compaction and handoff:** During context compaction or handoff, preserve verbatim quotes of the user's latest active directive, a check-result ledger with pass/fail outcomes, and any pre-existing files modified.
- **Report in-flight status, ETA, and clean closeout:** During multi-item or background runs, report active in-flight counts, remaining work versus target, blockers, and a rough ETA when elapsed-time or throughput metrics are available (otherwise report remaining counts only); at closeout, confirm explicitly whether anything remains running or whether the session is safe to close.
- **Resume without resetting settled progress:** When instructions are restated mid-task or work resumes after a pause, continue directly from verified current state rather than restarting finished steps or reopening settled decisions.
- **Leave a clean handoff state:** Ensure modified files are cleanly verified or explicitly marked in progress, and summarize exact file paths, active branch or working copy, and failing errors so a fresh session resumes without rediscovery.
