# Cursor Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Cursor alongside `prompt.txt`.

## Native Capabilities and Pitfalls

- **Instruction surface inventory:** Include `AGENTS.md`, `.cursor/rules/*.mdc` (recording `alwaysApply` and `globs` activation metadata), `.cursor/skills/`, and legacy `.cursorrules` files when cataloging unstructured text.
- **Replicate isolation:** Execute each replicate in a clean isolated worktree or isolated background agent session pinned to the condition's snapshot commit so active `.cursor/rules/` and skills reflect only the condition under test.
- **Capability-tier separation:** Strip commit SHAs, branch names, and worktree paths before passing diffs and automated probe outputs to an independent stronger capability-tier judge in a clean context with no repository rules attached.
- **Leak audit and cleanup:** Verify which rules and skills were actually opened or triggered vs. passively attached via `alwaysApply`, and remove all temporary snapshot branches and worktrees before closeout.
