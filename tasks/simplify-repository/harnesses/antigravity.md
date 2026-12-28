# Antigravity Harness Overlay: Simplify Repository

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Four-lens execution and wave orchestration:** For small or medium groups, evaluate all four cleanup lenses (`Reuse`, `Simplification`, `Efficiency`, `Altitude`) in a single focused pass before applying fixes in one mutating pass; reserve parallel `research` subagent lens fan-out (`invoke_subagent`) for genuinely large groups where context limits justify duplicate reads. For whole-repository sweeps spanning many disjoint ecosystem groups, fan out groups via `run_workflow` or bounded parallel `invoke_subagent` calls (serializing dependent waves), keep host git/PR writes in the parent session, and remove any temporary `workflow-self-*` worktrees and branches before closeout.
- **Independent refutation verification:** Under `VERIFY_LEVEL: standard` (whole-repo), delegate one fresh-context refutation subagent over the final combined diff rather than letting the editing worker self-certify equivalence; under `VERIFY_LEVEL: strict`, in every scope, also delegate one per changed group.
- **Single-diff fallback:** When `SCOPE` is narrowed to a single changed diff, prefer the installed `tidy-diff` skill if available (except under `read-only`); reserve wave fan-out for multi-group or whole-repository sweeps.
- **Large repositories:** For multi-wave whole-repository sweeps that may run long, recommend user-only `/goal` by name when sustained end-to-end completion fits.
