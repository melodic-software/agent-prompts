# Agent Harness Design

Read before building, configuring, tuning, or auditing an agent runtime harness, tool surface, multi-agent topology, resource budget, or unattended execution loop.

## Structure Calibration

- **Remove structure as models improve:** Harness scaffolding that patches an earlier model's limitation often over-constrains a more capable model. Treat every constraint, intermediate gate, and rigid workflow as carrying a burden of proof—keep structure that enforces a real safety or quality boundary, and remove structure that no longer adds measurable value.
- **Evaluate every harness change on score and cost:** Run representative task evaluations before and after adding or removing harness structure, comparing both completion accuracy and token, turn, or latency cost before retaining a change.

## Final-Gate Verification and Retries

- **Verify finished work at a final completion gate:** Run deterministic checks or evaluators against clear completion criteria once work finishes rather than inserting intermediate review models after every build stage or tool call.
- **Feed specific failures back with bounded retries:** Return concrete, actionable failure diagnostics from the completion check directly to the agent and enforce a strict retry ceiling so recovery converges instead of looping.
- **Avoid prompt-level verification rituals:** Do not pair external completion gates with instructions asking the agent to re-read or double-check completed actions, which inflate cost without improving accuracy.

## Tool Design

- **Prefer general tools with simple, familiar interfaces:** Provide composable general-purpose primitives (such as shell, file, git, or SQL interfaces) that capable models already understand well instead of locking strategies into pre-authored flows.
- **Avoid overlapping single-purpose tool sprawl:** Consolidate redundant narrow tools that force the model to guess between near-duplicate actions or cap how it coordinates multi-step work.
- **Keep narrow tools where boundaries or evals justify them:** Retain specialized narrow tools specifically when they enforce a security, permission, or data-integrity boundary, or when controlled testing proves they improve reliability or cost over general tools.

## Multi-Agent Calibration

- **Avoid mandatory delegation and fixed org-chart roles:** Do not force delegation to pre-defined specialist personas when a single agent loading skills or context on demand can solve the task directly without duplicate lookups or coordination tax.
- **Guide when delegation pays off and let the agent split by context:** Describe the conditions that make sub-agents worthwhile—isolated read-only exploration, strictly disjoint parallel writes, or author-independent final verification—and let the agent divide work around the context each subtask needs rather than fixed organizational titles.
- **Canary-profile large fan-outs and use lean handoff contracts:** Before fanning out more than 10 parallel subagents, run a single canary item first to profile runtime, token cost, and failure modes. Pass large outputs through files on disk by path rather than huge inline JSON payloads, and require an explicit status enum (for example, `done`, `blocked`, `failed`, or `skipped`) on every worker result so partial failures are never misread as clean passes.
- **Bind subagent working directories and verify runtime capabilities:** Spawn repository-scoped subagents with the target worktree as their working directory (`cwd`) so relative paths, git commands, and repo-local configuration resolve to the intended repository rather than a coordinator checkout. Verify which tools, binaries, and plugins are actually installed and active before relying on or recommending them.

## Resource Signals and Persistence

- **Surface real time and token limits transparently:** Expose actual timeout limits, elapsed wall-clock time, and token or turn budgets to the agent so it can pace long-horizon work, decide how many parallel sub-agents to run, and avoid starting unfinishable steps or stopping while ample budget remains.
- **State pacing intent and size budgets for native thinking:** Tell the agent whether to finish quickly or use available resources deeply. Recalibrate token and turn limits when upgrading to models with built-in or always-on thinking—keep hard limits as safety backstops, never undersized caps that force premature wrap-up or uncollected handoff notes.
- **Name unwanted early stops while preserving approval gates:** If an agent halts prematurely, explicitly name the classes of early stops to avoid while keeping required human approvals for irreversible or high-risk actions intact.
- **Tune runtime effort before adding prose admonitions:** Control depth of work through the runtime's reasoning-effort parameter rather than injecting emphatic prompt boosters; if outputs look shallow, increase effort before adding instructions.

## Unattended Problem Reporting

- **Give unattended agents a dedicated problem-reporting tool:** In non-interactive or background runs, provide a structured tool for reporting task or environment defects—such as missing files, broken credentials, misconfigured sandboxes, or tools that fail silently without returning an error.
- **Persist reports as harness-audit evidence:** Store submitted problem reports outside ephemeral run logs and feed them into periodic harness audits so recurring environment and tooling faults are fixed structurally rather than silently worked around.
