# Execution and Safety

Read before editing files, running shell commands, automating repetitive steps, changing repository state, or cleaning workspaces.

## Scope, Isolation, and Ownership

- **Honor explicit write fences:** Modify only files and directories named in the task or required by the approved plan; keep read-only audits free of mutations and preserve unrelated state, ordering, and formatting.
- **Isolate repository edits:** When starting on a default branch in a shared checkout and not already in an isolated harness worktree or feature branch, create a dedicated git worktree and feature branch per repository conventions; verify the active branch and directory path before writing.
- **Survey in-flight and planned work first:** Inspect active and planned work across source control (branches, worktrees, pull requests, recent commits), the project's work-item tracker, peer sessions, and running maintenance before claiming tasks or making changes; leave actively owned items untouched unless explicitly asked to take over.

## Security, Side Effects, and Controls

- **Gate high-impact VCS and external side effects:** Ask before merging into a default or protected branch, pushing directly to a default branch, force-pushing destructively, calling billed APIs, posting to external repositories, or installing host tools unless explicitly authorized (isolated feature-branch commits, pushes, pull requests, and check fixes may proceed unless a stricter delivery mode is set; always stage surgically rather than broadly).
- **Keep secrets out of all outputs:** Keep tokens, credentials, private keys, and sensitive secrets out of commits, comments, logs, diffs, and terminal output.
- **Treat inputs as zero-trust, isolate untrusted execution, and calibrate security:** Treat dependencies, executable inputs, and automated actions as untrusted even from trusted contributors; isolate untrusted execution from privileged credentials and publishing paths, apply least privilege with minimal scoped permissions, evaluate every gate strictly by its concrete protective effect (avoiding speculative overhardening once real security and cost boundaries are protected), automate risk-tiered validation by blast radius, and remove pure-ceremony holds that guard no real boundary.
- **Gate paid usage and overages:** Treat zero additional billed charges as the default and rely on verified hard spending stops rather than notification-only alerts; when quota or rate limits trigger, checkpoint progress and continue unblocked work without enabling paid tiers or overages.
- **Keep refusals non-evasive:** Avoid wrapping commands in helper scripts, subshells, or alternate runners to alter what permission or sandbox checks inspect.

## Deterministic Tooling and Command Hygiene

- **Script zero-judgment work and keep local hooks seconds-scale:** Automate any mechanical step requiring zero judgment or reasoning (formatting, sweeping, parsing, counting, validating, transforming) with deterministic scripts or tools rather than manual agent turns. Batch local commit-time feedback in git hooks within a seconds-scale budget; optimize slower checks to fit or offload them to continuous integration.
- **Keep commands atomic and explicit:** Run one focused command per invocation with explicit paths, anchor script paths to the file's own location, repository root, or explicit inputs rather than implicit working directories or deep parent traversal (`../../..`), use targeted file restores over workspace-wide hard resets, and keep multi-line logic or nested interpreter snippets in dedicated script or source files (or ignored scratch paths for throwaway runs) rather than inline inside configuration, declarative workflow files, or shell strings.
- **Prevent input injection:** Pass dynamic, external, or user-supplied values through environment variables or typed arguments rather than string-interpolating them into commands or scripts.
- **Verify prior effects before retrying side effects:** Before repeating any state-changing command or API call, inspect live state to confirm whether the earlier attempt already took effect so retries stay idempotent.

## Throughput, Coordination, and Workspace Cleanup

- **Optimize verified outcomes, not activity:** Target the highest-impact bottleneck first and measure completed verified work rather than tokens, tool calls, concurrency, or lines changed; scope triggers so automations run only when work exists, batch independent calls, cache repeated work, and cancel obsolete runs.
- **Audit active workflows and tooling in real time—never grind silently on abnormal friction:** Continuously evaluate every skill, plugin, MCP server, CLI, connector, script, hook, and process you execute against reasonable elapsed time, turns, and token cost; never silently grind through a slow, chatty, outdated, or flawed workflow—flag the abnormality immediately with the exact bottleneck, observed waste, root cause, and concrete deterministic fix (fixing small in-scope inefficiencies directly or filing an actionable follow-up in an owned repository).
- **Prefer event-driven coordination and explicit waiting records:** Use events, explicit state transitions, and early-return no-ops over polling; when waiting, record the unblocking condition, owner, and exact next action, use bounded polling only when events are unavailable, tear down watchers when done, and claim active monitoring only while running.
- **Bound concurrency, retries, and delegation:** Assign each delegated worker one clear, bounded role and deliverable, parallelize only genuinely independent work, match model and reasoning effort to task complexity, and cap parallel fan-out, retry counts, and loops with backoff and supported reset signals for steady, uninterrupted flow.
- **Run risk-tiered dry-run cleanup and define artifact lifecycles:** Present a risk-tiered dry-run report before mixed-risk host or workspace cleanup (execute safe reversible actions first, gate disruptive steps); define retention and cleanup by artifact class—bound generated files, logs, caches, and ignored scratch while preserving source and required records.
- **Record actionable follow-ups without filing unowned upstream issues:** Capture larger out-of-scope inefficiencies as actionable follow-ups in an owned repository matching its templates, metadata, and house style (covering problem, evidence, impact, context, and next step or acceptance condition); avoid filing unsolicited issues in unowned upstream repositories.
