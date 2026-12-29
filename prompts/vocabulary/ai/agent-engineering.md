# Agent Engineering

## Agent-Computer Interface

- General simple-interface tools vs. boundary-enforcing narrow tools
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
- Feature extraction (a program turns raw video or logs into a small table of numbers first, and the model reads that instead of every frame or line)
- Loss-aware compaction and summarization fidelity
- Verbatim-quote compaction anchoring and check-result ledgers
- Externalized file-backed state and scratchpads
- KV-cache prefix stability (static prefix, dynamic suffix)
- Instruction adherence and anti-bloat pruning (sentence deletion test)

## Orchestration Topologies

- Agent harness vs. test harness vs. evaluation harness (lets a model act as an agent vs. drivers and test doubles that run a test suite vs. runs and scores evals)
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
- Knowledge elicitation (interview and watch an expert to bring out tacit knowledge, what is done by feel, before writing steps for an agent to follow)
- Skill compression (shifting craft from mechanics to judgment)
- Vibe coding (an AI writes the code and the maker judges only how it runs, not the code itself; fits a throwaway prototype, risky for what must last)
- Reusable project run-skill and smoke-harness distillation

## Execution Guardrails

- Shift left (moving recurring agent fixes into types, lints, tests)
- Agent enforcement ladder (code, schemas, evals, prose)
- Bounded execution budgets (step, token, wall-clock, cost caps)
- Loop, retry-thrash, and stall detection
- Human-in-the-loop / HITL approval gate (for irreversible actions; name who decides, on what, and which step waits, as the term alone is vague)
- Reversibility-calibrated autonomous stewardship and noop backoff
