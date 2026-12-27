# Agent Harness Design

Read before building, configuring, tuning, or auditing an agent runtime harness, tool surface, multi-agent topology, resource budget, or unattended execution loop.

## Contents

- [Structure Calibration and Final Gates](#structure-calibration-and-final-gates)
- [Tool Design](#tool-design)
- [Multi-Agent Calibration](#multi-agent-calibration)
- [Resource Signals and Unattended Reporting](#resource-signals-and-unattended-reporting)

## Structure Calibration and Final Gates

- **Remove structure as models improve:** Scaffolding that patched an earlier model's limitation often over-constrains newer models. Put the burden of proof on every constraint, gate, and rigid workflow—keep structure enforcing a real safety or quality boundary, and delete structure without measurable gain.
- **Evaluate every harness change on score and cost:** Run representative task evals before and after adding or removing structure, comparing completion accuracy alongside token, turn, and latency cost.
- **Verify finished work at a final completion gate with bounded retries:** Run deterministic checks or evaluators against clear completion criteria once work finishes rather than inserting intermediate review models after every step. Feed concrete, fix-naming failure diagnostics directly back to the agent under a strict retry ceiling so recovery converges instead of looping.

## Tool Design

- **Prefer composable general tools; keep narrow tools only for boundaries or proven gains:** Provide simple general-purpose primitives (shell, file, git, SQL) that models already understand instead of overlapping single-purpose tool sprawl that forces guessing. Retain specialized narrow tools specifically when they enforce a security, permission, or data-integrity boundary, or when controlled evals prove better reliability or lower cost.

## Multi-Agent Calibration

- **Avoid fixed org-chart routing and pass concise standing boundaries to workers:** Do not force delegation to pre-defined specialist personas when one agent loading context on demand can solve the task directly; let the agent split work around context boundaries rather than titles. Whenever a coordinator spawns subagents, include a concise standing-rules brief covering scope fences, safety boundaries, and verification requirements so workers never run ungrounded.
- **Canary-profile large fan-outs and use lean handoff contracts:** Before fanning out more than 10 parallel subagents, run a single canary item first to profile runtime, token cost, and failure modes. Pass large outputs via files on disk by path rather than huge inline JSON payloads, and require an explicit status enum (`done`, `blocked`, `failed`, or `skipped`) on every worker result so partial failures are never misread as clean passes.
- **Bind subagent working directories and verify runtime capabilities:** Spawn repository-scoped subagents with the target worktree as their working directory (`cwd`) so relative paths, git commands, and repo config resolve to the intended repository. Verify which tools, binaries, and plugins are actually installed and active before relying on them.

## Resource Signals and Unattended Reporting

- **Surface real time and token limits and size for native thinking:** Expose actual timeout limits, elapsed wall-clock time, and token or turn budgets so the agent can pace long-horizon work and avoid starting unfinishable steps. State pacing intent (fast vs. deep), recalibrate limits when upgrading to models with built-in thinking (keep hard limits as safety backstops, never undersized caps), and explicitly name unwanted early stops while preserving high-risk human approval gates.
- **Give unattended agents a dedicated problem-reporting tool:** In non-interactive or background runs, provide a structured tool for reporting environment or harness defects (missing files, broken credentials, misconfigured sandboxes, silent tool failures). Persist submitted reports outside ephemeral run logs and feed them into periodic harness audits so recurring faults are fixed structurally.
