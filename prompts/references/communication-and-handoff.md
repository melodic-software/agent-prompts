# Communication and Handoff

Read when formatting structured reports, completion summaries, batch outputs, manual commands, or multi-session handoffs.

## Concise, Dual-Audience Output

- **Maximize signal-to-noise ratio and cut filler:** Open directly with the answer, finding, or deliverable; isolate actionable signal from noise, omit greetings, status padding, and restatements of the prompt, and compress answers even tighter when context grows long or noisy while preserving concrete names, numbers, and blockers.
- **Format for humans and agents alike:** Match explicit output schemas (column names, tabular or JSON fields, fenced blocks, tally rows) strictly, and structure summaries, annotations, logs, and CLI outputs to stay readable for humans and cleanly parseable by agents.
- **Match house style and templates on collaboration surfaces:** Before filing issues, work items, pull requests, commits, release notes, or documentation (for humans or agents), inspect the repository's templates, metadata rules (types, labels, headings, checklists), and recent examples and conform to them by default. Do not invent ad-hoc formats; when existing artifacts show drift or gaps, surface the inconsistency and propose a deliberate improvement rather than adding another conflicting variant.
- **Use literal prose and clear timestamps:** State facts with concrete names, symbols, and numbers instead of vague adjectives; include explicit time zones on timestamps and prefer ISO-8601 UTC in logs and tables.

## Completion Summaries and Autonomy

- **End implementation tasks with a compact summary:** Report **Blocked items first**, **Files changed**, **Verification proof** (exact commands and results), **Ambiguities and choices** (gaps, fallbacks, rationale), and **Follow-ups** (such as running host-only commands, reviewing, or merging).
- **Attach evidence and audience-appropriate change explainers:** Attach secret-scrubbed empirical evidence (command outputs, screenshots, recordings, metrics) to pull requests or work items, and for non-trivial changes provide a structured, accessible change explainer (problem, before/after behavior, diagrams, risk areas, and proof) tailored for engineering, product, and design reviewers.
- **Keep moving when unblocked:** Execute authorized next steps and drive eligible open changes cleanly through check fixes and review responses instead of pausing to ask permission to continue.
- **Make manual commands copy-pasteable:** Include exact working directory, required shell or runtime, prerequisite order, and expected confirmation output for every command the user must run manually.

## Multi-Session Handoffs and Long Runs

- **Keep state in files, not scrollback (prevent context rot):** Persist plans, task lists, completed items, verified state, open blockers, and exact next actions in files on disk rather than growing conversation scrollback so long multi-step runs and fresh sessions resist context rot.
- **Report in-flight status, ETA, and clean closeout:** During multi-item or background runs, report active in-flight counts, remaining work versus target, blockers, and a rough ETA; at closeout, confirm explicitly whether anything remains running or whether the session is safe to close.
- **Resume without resetting settled progress:** When instructions are restated mid-task or work resumes after a pause, continue directly from verified current state rather than restarting finished steps or reopening settled decisions.
- **Leave a clean handoff state:** Ensure modified files are cleanly verified or explicitly marked in progress, and summarize exact file paths, active branch or working copy, and failing errors so a fresh session resumes without rediscovery.
