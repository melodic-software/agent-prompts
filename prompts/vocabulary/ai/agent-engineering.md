# Agent Engineering

## Agent-Computer Interface (ACI) and Tools

- Narrow cohesive tool contracts
- Unambiguous tool names and schemas
- Poka-Yoke actionable tool error messages
- Token-efficient pagination, filtering, and output truncation
- Idempotent and reversible tool actions
- Constrained decoding and schema-validated outputs
- Parallel tool-call batching
- Tool-description clarity and parameter ergonomics
- Uncut pre-mutation tool-schema inspection

## Context Engineering

- Context budget management and token economics
- Progressive disclosure of instructions, skills, and tools
- Context rot and signal-to-noise degradation
- Lost-in-the-middle attention dilution
- Loss-aware compaction and summarization fidelity
- Verbatim-quote compaction anchoring and check-result ledgers
- Externalized file-backed state and scratchpads
- KV-cache prefix stability (static prefix, dynamic suffix)
- Instruction adherence and anti-bloat pruning (sentence deletion test)

## Orchestration Topologies and Patterns

- Deterministic workflows vs. autonomous agent loops
- Prompt chaining
- Intent and capability routing
- Parallel fan-out and consensus voting
- Independent multi-pass claim verification
- Partial fan-out "not covered" honesty
- Orchestrator-worker delegation
- Evaluator-optimizer refinement loops
- Autonomous agent loops (ReAct / plan-act-observe)
- Parallel divergent exploration
- Durable resumable execution checkpoints
- Subagent context isolation
- Multi-agent handoff contracts and isolated workspaces
- Worker-diff trust-but-verify inspection
- Stateful completion invariants (paused human steps and drafts stay incomplete)
- Structured agent memory (episodic, semantic, procedural)
- Memory-vs.-work-log separation (pruning ephemeral status and task-only rules)
- Semantic-topic memory retrieval (avoiding surface keyword overlap)
- Skill compression (shifting craft from mechanics to judgment)
- Reusable project run-skill and smoke-harness distillation

## Guardrails and Enforcement

- Shift left (moving recurring agent fixes into types, lints, tests)
- Deterministic enforcement ladder (code, schemas, evals, prose)
- Bounded execution budgets (step, token, wall-clock, cost caps)
- Loop, retry-thrash, and stall detection
- Human-in-the-loop (HITL) approval gates for irreversible actions
- Reversibility-calibrated autonomous stewardship and noop backoff
- Tiered action-classifier policy (allow, overridable deny, absolute deny)
- Four-axis policy-rule audit (clarity, completeness, conflicts, actionability)
- Execution sandboxing and least-privilege capability scoping
