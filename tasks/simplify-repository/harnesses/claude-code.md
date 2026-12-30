# Claude Code Harness Overlay: Simplify Repository

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Native bundled `/simplify` skill behavior and boundary:** Check that bundled `/simplify` is available in the session before using it. Under `DELIVERY_MODE: read-only`, do not invoke bundled `/simplify`, since it edits files; run the four-lens review in `prompt.md` directly.
  - Bundled `/simplify` runs **four parallel review agents** (`Reuse`, `Simplification`, `Efficiency`, `Altitude`—falling back to one sequential inline pass if the `Agent` tool is unavailable) over a single target diff, then deduplicates and applies fixes directly in the main session. It is quality-only (correctness bugs belong to `/code-review`) and does **not** split whole repositories into ecosystem groups, protect exclusions, run refutation checks, or run builds/tests after editing.
  - Prefer bundled `/simplify` directly for a single file, single small path, or focused diff—and always follow it with the repository's canonical build, lint, and test checks.
  - For a multi-group sweep running directly in Claude Code: default to a single-agent four-lens pass per group followed by one independent final-diff fresh-context refutation `Agent` check on whole-repository sweeps (reserving parallel four-lens `Agent` fan-out for genuinely large groups; under `VERIFY_LEVEL: strict`, also check every changed group), or invoke bundled `/simplify` sequentially one code group at a time (fingerprinting tracked files outside the active group before and after each call so outside-scope mutations abort cleanly, followed by verification).
  - **Single mutating pass invariant:** Never run both bundled `/simplify` and a simplifier subagent over the same group, never invoke bundled `/simplify` in parallel waves, and never hand an ungrouped whole repository or a `docs`-only staleness sweep directly to `/simplify`.
- **Isolation and tracking:** Use `EnterWorktree` when isolating branch/PR delivery (`ask-before-merge` or `end-to-end`), and track groups with `TaskCreate`/`TaskUpdate` when those tools are available in the session (falling back to a checklist otherwise).
