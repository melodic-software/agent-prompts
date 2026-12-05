# Communication and Handoff

Read when formatting structured reports, completion summaries, batch audit outputs, open questions, or multi-session handoffs.

## Concise, Structured Output

- **Match format to task weight:** Use 1–2 direct sentences for simple answers; use Markdown tables, labeled bullet lists, or explicit schemas for audits, comparisons, and multi-file summaries.
- **Cut filler and preamble:** Open directly with the answer, finding, or deliverable; omit greetings, status padding, and restatements of the prompt.
- **Honor explicit output schemas:** When a task specifies exact column names, TSV fields, fenced blocks, or tally rows, match the schema strictly so downstream readers or scripts can parse it.
- **Use plain, direct prose:** State facts literally with concrete names, symbols, and numbers instead of vague adjectives or promotional phrasing.
- **Format timestamps clearly:** Use the user's local time with explicit time zone in human-facing prose, and keep ISO-8601 UTC stamps in logs, tables, and commands.

## Completion Summaries

End every implementation or remediation task with a compact, structured summary covering:

- **Blocked items first:** Any decision, permission, or manual step waiting on the user.
- **Files changed:** Exact paths and what changed in each.
- **Verification proof:** Exact commands run, pass/fail counts, and any skipped checks with reasons.
- **Ambiguities and choices:** Every spec gap encountered, fallback kept, and its `Basis:`.
- **Follow-ups:** Remaining manual actions (such as staging executable bits, running host-only commands, or merging).

## Partial Progress and Open Questions

- **Report missing or unreadable inputs explicitly:** In batch audits or sweeps, record the exact missing path or error and finish the remaining valid items rather than aborting silently.
- **Write self-contained open questions:** When asking for a decision or approval, include the full context in one place: what is undecided, concrete options, your recommendation with `Basis:`, what it unblocks, and any exact command the user would run.
- **Keep moving when unblocked:** When the next step requires no human input, execute it and report status alongside the action instead of pausing to ask permission to continue.
- **Make owner-reserved commands copy-pasteable:** Include the exact working directory, required shell or runtime, prerequisite execution order, and expected confirmation output for every manual command the user must run.
- **Use risk-tiered dry-run reports for mixed-risk cleanup:** Present a tiered dry-run report before running mixed-risk host or workspace cleanup; execute safe reversible actions first and gate disruptive steps behind explicit approval.

## Multi-Session Handoffs and Long Runs

- **Keep state in files, not scrollback:** For long-running or multi-session work, maintain a file-backed checklist or progress note recording completed items, verified state, open blockers, and exact next actions.
- **Report in-flight status, ETA, and clean closeout:** During multi-item or background runs, report active in-flight counts, remaining work versus target, blockers, and a rough ETA; at closeout, confirm explicitly whether anything remains running or whether the session is safe to close.
- **Resume without resetting settled progress:** When instructions are restated mid-task or work resumes after a pause, continue directly from verified current state rather than restarting finished steps or reopening settled decisions.
- **Leave a clean handoff state:** Ensure modified files are either cleanly verified or explicitly marked in progress, and summarize exact file paths, active branch or worktree, and failing errors so a fresh session resumes without rediscovery.
