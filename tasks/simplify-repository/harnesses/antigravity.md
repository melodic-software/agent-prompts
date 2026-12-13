# Antigravity Harness Overlay: Simplify Repository

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Four-lens fan-out and wave orchestration:** For focused single-group passes, fan out the four read-only cleanup lenses (`Reuse`, `Simplification`, `Efficiency`, `Altitude`) in parallel via four `research` subagents (`invoke_subagent`), then deduplicate and apply fixes in one mutating pass. For whole-repository sweeps spanning many disjoint ecosystem groups, fan out groups via `run_workflow` or bounded parallel `invoke_subagent` calls (serializing dependent waves), keep host git/PR writes in the parent session, and remove any temporary `workflow-self-*` worktrees and branches before closeout.
- **Independent refutation verification:** Under `VERIFY_LEVEL: standard` (whole-repo) or `strict`, delegate per-group behavioral refutation checks to a separate fresh-context subagent rather than letting the editing worker self-certify equivalence.
- **Single-diff fallback:** When `SCOPE` is narrowed to a single changed diff, prefer the installed `tidy-diff` skill if available; reserve wave fan-out for multi-group or whole-repository sweeps.
- **Large repositories:** For multi-wave whole-repository sweeps that may run long, recommend user-only `/goal` by name when sustained end-to-end completion fits.
