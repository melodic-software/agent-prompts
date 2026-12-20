# Agent Engineering

## Agent-Computer Interface (ACI) and Tools

- Narrow cohesive tool contracts
- Unambiguous tool names and schemas
- Poka-Yoke actionable tool error messages
- Token-efficient pagination, filtering, and output truncation
- Idempotent and reversible tool actions
- Constrained decoding and schema-validated outputs
- Tool-description clarity and parameter ergonomics

## Context Engineering

- Context budget management and token economics
- Progressive disclosure of instructions, skills, and tools
- Context rot and signal-to-noise degradation
- Lost-in-the-middle attention dilution
- Loss-aware compaction and summarization fidelity
- Externalized file-backed state and scratchpads
- KV-cache prefix stability (static prefix, dynamic suffix)
- Instruction adherence and anti-bloat pruning (sentence deletion test)

## Orchestration Topologies and Patterns

- Prompt chaining
- Intent and capability routing
- Parallel fan-out and consensus voting
- Orchestrator-worker delegation
- Evaluator-optimizer refinement loops
- Autonomous agent loops (ReAct / plan-act-observe)
- Divergent prototype swarming (speedpainting)
- Multi-agent handoff contracts and isolated workspaces
- Structured agent memory (episodic, semantic, procedural)
- Skill compression (shifting craft from mechanics to judgment)

## Guardrails and Enforcement

- Shift left (moving recurring agent fixes into types, lints, tests)
- Deterministic enforcement ladder (code, schemas, evals, prose)
- Bounded execution budgets (step, token, wall-clock, cost caps)
- Loop, retry-thrash, and stall detection
- Human-in-the-loop (HITL) approval gates for irreversible actions
- Execution sandboxing and least-privilege capability scoping
