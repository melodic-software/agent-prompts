# Cursor Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Cursor alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Instruction and MCP surface inventory:** Include `AGENTS.md`, `.cursor/rules/*.mdc` (recording `alwaysApply` and `globs` activation metadata), `.cursor/skills/`, legacy `.cursorrules` files, and `.cursor/mcp.json` server definitions (when `mcp-servers` is in `SURFACES`) when cataloging agent-facing surfaces.
- **Replicate isolation:** Execute each replicate in a clean isolated worktree or isolated background agent session pinned to the condition's snapshot commit with sanitized project-shaped directory and branch names (never meta words like `eval` or `candidate`) so active `.cursor/rules/` and skills reflect only the condition under test.
- **Capability-tier separation:** Strip commit SHAs, branch names, and worktree paths before passing diffs and automated probe outputs to an independent stronger capability-tier judge (from another model vendor where one is already approved for the repository's data) in a clean context with no repository rules attached.
- **Leak audit and cleanup:** Record each replicate worktree path and session ID at launch, then audit only this run's replicate workspaces under their `agent-transcripts/` directories (never globbing across `~/.cursor/projects/*/`). Verify which rules and skills were actually opened or triggered vs. passively attached via `alwaysApply`, flag any cross-condition git-history reads, and remove all temporary snapshot branches and worktrees before closeout.
