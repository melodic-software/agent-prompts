# Claude Code Harness Overlay: Simplify Repository

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Primary batch orchestrator (`/code-tidying:batch-simplify`):** Check whether `/code-tidying:batch-simplify` resolves in the current session. When installed, invoke it as the primary orchestrator for whole-repository, branch-diff, and time-window sweeps:
  - Map `SCOPE: entire-repository` to `/code-tidying:batch-simplify repo` (appending any narrowed `<path>`), `branch-diff` to `branch`, and `recent:<window>` to `<window>` (for example, `48h`).
  - Map `INCLUDE_DOCS: true` by appending `docs`, and map `DELIVERY_MODE: ask-before-commit` in repo mode by appending `in-place` (leaves verified changes staged without opening a branch or PR).
  - In `repo` mode, `/code-tidying:batch-simplify` dispatches grouped simplifier subagents (`code-simplifier` when installed, else general-purpose) paired with a final-diff refutation gate (or per-group refutation under `VERIFY_LEVEL: strict`) rather than calling bundled `/simplify`, while diff/window modes invoke bundled `/simplify` sequentially per group as its native step (skipping it in `docs` mode or `--unattended`).
- **Native bundled `/simplify` skill behavior and boundary:** Check availability dynamically—never assume bundled `/simplify` is present.
  - Bundled `/simplify` runs **four parallel review agents** (`Reuse`, `Simplification`, `Efficiency`, `Altitude`—falling back to one sequential inline pass if the `Agent` tool is unavailable) over a single target diff, then deduplicates and applies fixes directly in the main session. It is quality-only (correctness bugs belong to `/code-review`) and does **not** split whole repositories into ecosystem groups, protect exclusions, run refutation checks, or run builds/tests after editing.
  - Prefer bundled `/simplify` directly for a single file, single small path, or focused diff—and always follow it with the repository's canonical build, lint, and test checks.
  - When `/code-tidying:batch-simplify` is not installed and a multi-group sweep runs directly in Claude Code: default to a single-agent four-lens pass per group followed by one independent final-diff fresh-context refutation `Agent` check on whole-repository sweeps (reserving parallel four-lens `Agent` fan-out or per-group refutation for genuinely large or `VERIFY_LEVEL: strict` risk groups), or invoke bundled `/simplify` sequentially one code group at a time (fingerprinting tracked files outside the active group before and after each call so outside-scope mutations abort cleanly, followed by verification).
  - **Single mutating pass invariant:** Never run both bundled `/simplify` and a simplifier subagent over the same group, never invoke bundled `/simplify` in parallel waves, and never hand an ungrouped whole repository or a `docs`-only staleness sweep directly to `/simplify`.
- **Isolation and tracking:** Use `EnterWorktree` when isolating branch/PR delivery (`ask-before-merge` or `end-to-end`), and track groups with `TaskCreate`/`TaskUpdate` when those tools are available in the session (falling back to a checklist otherwise).
