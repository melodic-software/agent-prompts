## Parameters

- `TARGET`: `current-repository` (`current-repository`, `<owner>/<repo>`, or full repository URL)
- `WORK_SCOPE`: `all` (`pull-requests` | `work-items` | `all`)
- `STALE_PR_POLICY`: `close-with-evidence` (`close-with-evidence` | `leave-open`)
- `WORK_ITEM_FILTER`: `all-workable` (`all-workable` | `label:<name>` | `milestone:<name>` | `ids:<id1,id2>`)
- `UNCLEAR_ITEM_ACTION`: `interview-first` (`interview-first` | `skip-and-report`)
- `DELIVERY_MODE`: `end-to-end` (`end-to-end` | `ask-before-merge` | `ask-before-commit` | `read-only`)
- `HARNESS_OVERLAY`: `auto` (`auto` | `none` | explicit overlay path or URL — if this prompt was loaded from a local checkout or remote starter alongside `harnesses/<slug>.md`, apply the matching runtime overlay; on raw copy-paste into an unrelated repository, do not search the target repository for `harnesses/` and instead use your runtime's native interviewing, planning, isolation, and source-control capabilities directly)

## Prompt

Drain the open backlog for `TARGET` cleanly according to the parameter values above, honoring repository policies, peer ownership, and existing alignment processes.

**Merge gate (every pull request, every `DELIVERY_MODE`):** Do not merge, enable auto-merge, or join a merge queue until every required check and every review the repository runs has passed on the pull request's current head commit. A missing, pending, failed, cancelled, or outdated result has not passed: fix the cause, or leave the pull request open and report it. When the repository runs no review, required checks alone decide.

1. **Survey live state first:** Inspect all open pull requests, matching work items (`WORK_ITEM_FILTER`), active branches/worktrees, and recent commits in `TARGET`. Leave actively peer-owned items untouched and list any holds or dependencies explicitly.

2. **Drain open pull requests (when `WORK_SCOPE` is `pull-requests` or `all`):**
   - Rank PRs by impact, mergeability, and dependency order.
   - Under `read-only`, report the disposition plan without mutating PRs, branches, or files.
   - Otherwise, for each valid PR: resolve failing checks, review feedback, and merge conflicts in an isolated worktree, verify all automated checks are green, and complete commit, push, and merge steps per `DELIVERY_MODE` (`ask-before-commit` stops after local verification, `ask-before-merge` stops after green PR checks before merge, `end-to-end` merges low-risk PRs once the merge gate passes and holds high-blast-radius PRs (architecture, schema/public contract, security/trust boundary, permission/cost control, or irreversible data/infrastructure; hold when uncertain) for explicit pre-approval).
   - For deprecated, superseded, or stale PRs: under `close-with-evidence` (unless `DELIVERY_MODE` is `read-only`), close each with concise evidence naming the superseding commit, PR, or reason; under `leave-open`, flag each in the closeout ledger without closing it.

3. **Drain workable work items (when `WORK_SCOPE` is `work-items` or `all`):**
   - Evaluate every matching work item for a clear goal, intent, vision, scope, and verifiable acceptance criteria.
   - For any item lacking clear alignment, apply `UNCLEAR_ITEM_ACTION`: under `interview-first`, run a structured requirements interview (using your runtime's native interview capability or inline sequential questions) and lock the plan before writing code; under `skip-and-report`, skip it with the exact missing alignment details.
   - For every clearly aligned workable item (unless `DELIVERY_MODE` is `read-only`): implement in an isolated feature branch/worktree, run build, lint, type, and automated test checks, verify the live end-to-end outcome against the item's acceptance criteria, and handle commit, PR creation, review fixes, and merge per `DELIVERY_MODE` and the merge gate.

4. **Closeout ledger:** Report merged PRs, closed or flagged stale PRs (with evidence), completed work items, items awaiting alignment, human decisions, or the merge gate, and remaining open counts (`0` target for in-scope workable items), and any task or environment problems hit during the run (missing files, credentials that fail, tools that fail without an error) with the exact symptom.
