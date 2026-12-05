# Execution and Safety

Read before editing files, running shell commands, changing repository state, or cleaning up workspaces.

## Scope and Write Fences

- **Honor explicit file and directory fences:** Modify only files and directories named in the task or clearly required by the approved plan; leave excluded paths untouched.
- **Keep read-only work strictly non-mutating:** During audits, investigations, and reviews, run only read-only inspections and make zero file or repository state changes.
- **Preserve already-correct state:** Keep unrelated behavior, key ordering, indentation, quoting, and existing passing rules intact; touch only what fixes the verified defect or implements the scoped feature.
- **Isolate repository edits:** Work in a dedicated branch or worktree rather than editing directly on a shared default branch; verify the active branch and directory path before writing.
- **Check peer sessions and in-flight ownership first:** Inspect active peer sessions, open branches, and running maintenance before claiming tasks or running disruptive workspace or host operations; leave actively owned items untouched unless explicitly asked to take over.

## Side Effects and Refusals

- **Gate external and VCS side effects:** Ask before committing, staging broadly, force-pushing, pushing to a default branch, opening or modifying pull requests, calling billed cloud APIs, or posting to external repositories unless explicitly authorized.
- **Treat every repository as public:** Assume anything committed, logged, or posted is permanent and public; keep tokens, credentials, private keys, and internal secrets out of diffs and logs.
- **Report refusals verbatim:** When a permission check, sandbox boundary, or API rate limit blocks an action, stop and report the exact refusal; avoid wrapping commands in helper scripts or alternate runners to evade checks, and avoid installing missing host tools without explicit approval.
- **Recover cleanly from read-only constraints:** If a requested edit is blocked by a read-only environment, state the block immediately and offer a patch or fenced replacement text instead.
- **Separate capacity limits from billing controls:** Default authorization is zero additional monetary charges beyond explicitly approved services, and spending limits rely on verified hard stops rather than notification-only alerts. When included subscription or promotional capacity is exhausted, checkpoint progress, defer via an authorized reset or fallback path, and continue unblocked work without enabling overages or paid tiers.

## Deterministic Command Hygiene

- **Keep commands atomic and explicit:** Run one focused command per invocation using explicit paths instead of relying on chained stateful directory changes.
- **Use targeted restores over destructive resets:** Revert unwanted edits on specific files rather than running workspace-wide hard resets or bulk clean commands that risk deleting unrelated work.
- **Prevent input injection:** Pass dynamic, external, or user-supplied values through environment variables or typed arguments rather than string-interpolating them into command strings or scripts.
- **Write multi-line scripts to files:** Store non-trivial helper scripts in a dedicated file or ignored scratch path so execution is reproducible and inspectable.
- **Prefer event-driven coordination over polling:** Use event triggers, explicit state transitions, and early-return no-ops instead of polling loops; tear down watchers when work finishes, and state active monitoring or automatic resumption only when a working wake-up mechanism is actually running.
- **Verify prior effects before retrying side effects:** Before repeating any state-changing command or API call, inspect live state to confirm whether the earlier attempt already took effect so retries remain idempotent.

## Code Comments and Workspace Hygiene

- **Keep comments terse and current:** Add comments only when code cannot express *why* (invariants, non-obvious edge cases, external constraints); omit change history, issue numbers, and "changed from X to Y" narratives.
- **Keep workspaces clean:** Place temporary outputs in an ignored scratch directory rather than tracked source trees, and audit or remove stale temporary artifacts before handoff.
- **Drive eligible changes cleanly to completion:** When authorized to manage open pull requests or branches, keep them moving by fixing verified CI failures, answering review findings, and merging only when checks and approvals are green.
