# Agent Harness Design

Read before building, configuring, tuning, or auditing an agent runtime harness, tool surface, multi-agent topology, resource budget, or unattended execution loop.

## Structure Calibration and Final Gates

- **Remove structure as models improve:** Put the burden of proof on every constraint, gate, and rigid workflow—keep structure enforcing a real safety or quality boundary, and delete scaffolding that patched older model limits without measurable gain.
- **Evaluate harness changes on score and cost:** Run representative task evals before and after adding or removing structure, comparing completion accuracy alongside token, turn, and latency cost.
- **Verify finished work at a final completion gate with bounded retries:** Run deterministic checks or evaluators against clear completion criteria once work finishes rather than inserting intermediate review models after every step; feed concrete, fix-naming failure diagnostics back under a strict retry ceiling so recovery converges.

## Tool Design and Multi-Agent Calibration

- **Prefer composable general tools:** Expose simple general-purpose primitives (shell, file, git, SQL) models already understand instead of single-purpose tool sprawl. Keep narrow tools specifically when they enforce a security, permission, or data-integrity boundary, or when controlled evals prove better reliability or lower cost.
- **Avoid fixed org-chart routing and pass concise standing boundaries:** Do not force delegation to pre-defined specialist personas when one agent loading context on demand can solve the task directly; split work around context boundaries rather than titles. Pass every spawned subagent a concise standing brief covering scope fences, safety boundaries, and verification requirements.
- **Canary large fan-outs, use lean handoffs, and bind `cwd`:** Run a single canary item before fanning out `> 10` parallel subagents to profile runtime, cost, and failure modes. Pass large outputs via files on disk by path rather than huge inline JSON payloads, require an explicit status enum (`done`, `blocked`, `failed`, or `skipped`) on worker results, spawn repo-scoped subagents with the target worktree as `cwd`, and verify installed tools/plugins before relying on them.

## Resource Signals and Unattended Reporting

- **Surface real time/token limits and size for native thinking:** Expose actual timeout limits, elapsed wall-clock time, and token/turn budgets so agents can pace long-horizon work. State pacing intent (fast vs. deep), recalibrate limits for models with built-in thinking (hard safety backstops, not undersized caps), and name unwanted early stops while preserving high-risk approval gates.
- **Provide a dedicated problem-reporting tool for unattended runs:** Give non-interactive agents a structured tool to report environment or harness defects (missing files, broken credentials, misconfigured sandboxes, silent tool failures), persisted outside ephemeral run logs and fed into periodic harness audits.
