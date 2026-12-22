## Parameters

- `SCOPE`: `current-repository` (or explicit repository/path list)
- `TASK_COUNT`: `1-2` (representative real tasks from the target repository)
- `REPLICATES`: `3` (fresh isolated runs per condition)
- `PRUNE_RULE`: `drop the larger text set unless its median beats the smaller set by at least 2 points`
- `CONDITIONS`: `A: full current instructions/skills | B: domain-only instructions | C: minimal root instructions only (0 skills/extra docs)`
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)
- `HARNESS_OVERLAY`: `auto` (`auto` | `none` | explicit overlay path or URL — if this prompt was loaded from a local checkout or remote starter alongside `harnesses/<slug>.md`, apply the matching runtime overlay; on raw copy-paste into an unrelated repository, do not search the target repository for `harnesses/` and instead use your runtime's native isolated workspace, transcript-inspection, and independent judging capabilities directly)

## Prompt

Audit all unstructured agent-facing text within `SCOPE` (root instruction files, scoped rules, skills, and architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. **Inventory:** List every doc, rule, and skill file with its byte size, and classify each claim into:
   - **Restates code or types** (delete)
   - **Mechanically enforceable** (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - **Irreducible judgment call** (candidate to keep, only if concise)

2. **Prune and enforce:** Under `read-only`, report the proposed executable checks, dead prose deletions, and minimal root instructions without modifying tracked files; under `apply`, move enforceable rules into CI, lints, and tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch.

3. **Run a blinded ablation eval before keeping any remaining instructions or skills:**
   - Pick `TASK_COUNT` representative real tasks from this repository with an objective rubric and automated stress/probe tests.
   - Pre-register `PRUNE_RULE` before running any replicate.
   - Run `REPLICATES` fresh isolated replicates per arm across `CONDITIONS` on clean commits that differ strictly in the text under test.
   - Audit transcripts for leaks (verify which files were actually opened vs. passively present in the system prompt, and verify zero git-history or out-of-workspace leaks).
   - Grade blinded diffs and built artifacts strictly (strip branch names, commit SHAs, worktree paths, and condition notes) using a separate independent judge model from a neutral working directory plus automated probe tests.

4. **Report and act:** Report the scorecard, which docs and skills were never opened, and where extra text hurt or helped. List every task or environment problem (missing tool, failed credential, tests that could not run) with its exact symptom, and leave those replicates out of the medians instead of scoring them. Under `read-only`, list exact prune recommendations without modifying tracked files; under `apply`, delete everything that fails `PRUNE_RULE` and convert recurring failure modes into executable tests or lints rather than new prose.
