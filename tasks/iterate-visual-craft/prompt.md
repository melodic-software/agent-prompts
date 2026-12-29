## Parameters

- `TARGET_DELIVERABLE`: `interactive prototype or visual scene` (`interactive prototype or visual scene` or explicit app, scene, UI flow, or asset path)
- `EXECUTION_BUDGET`: `real-time 60fps` (`real-time 60fps` | `interactive web` | `offline quality-first render`)
- `MAX_CRITIQUE_ROUNDS`: `2` (positive integer bounding fresh-subagent critique and blind A/B comparison rounds)
- `REFERENCE_ARTIFACTS`: `none` (`none` or attached sketches, wireframes, style tiles, screenshots, or marked-up diffs)
- `OUTPUT_MODE`: `apply` (`apply` | `report-only`)

## Prompt

Iteratively build or refine `TARGET_DELIVERABLE` under `EXECUTION_BUDGET`, grounding changes in `REFERENCE_ARTIFACTS`, live visual inspection, bounded fresh-subagent critique (`MAX_CRITIQUE_ROUNDS`), and blind A/B baseline verification according to `OUTPUT_MODE`.

- **`OUTPUT_MODE` guard (applies across all steps):** When `OUTPUT_MODE` is `report-only`, keep the repository strictly read-only with zero file, asset, or code mutations across Steps 1–5—inspect the existing deliverable against `EXECUTION_BUDGET`, run live observation and fresh-context critique, and output a prioritized remediation plan without authoring or editing. Execute build, defect-fix, polish, and baseline-revert mutations only when `OUTPUT_MODE` is `apply`.

### 1. Inspect Raw References

Before writing or editing code, inspect every raw visual input in `REFERENCE_ARTIFACTS` (sketches, wireframes, style tiles, screenshots, marked-up diffs) directly alongside the current deliverable:

1. Cross-check all sources and report concrete contradictions ("what does not match up?") across sketches, specs, existing assets, and live output before authoring or critiquing.
2. When applying mid-flight markups or localized visual feedback (`OUTPUT_MODE: apply`), explicitly preserve unmarked regions and retain the established pass or layout structure unless redesign is requested.

### 2. Lock Execution Budget

Lock `EXECUTION_BUDGET` upfront so rendering, geometry, animation, and UI choices stay in one consistent paradigm:

- **`real-time 60fps`:** stay within interactive frame-time and memory budgets using real-time rendering, animation, and responsive input loops rather than offline-only techniques.
- **`interactive web`:** prioritize smooth layout, paint, typography, responsive viewports, and accessible interaction states without layout shift or jank.
- **`offline quality-first render`:** prioritize physical and perceptual fidelity, lighting accuracy, and detail over interactive frame rate.

When `OUTPUT_MODE` is `apply` and `TARGET_DELIVERABLE` does not exist yet, build a rough but complete end-to-end vertical pass first—establishing silhouette, composition, lighting hierarchy, and core interaction—before investing in secondary polish. When it already exists, start from its current state. When `OUTPUT_MODE` is `report-only`, skip authoring and evaluate the existing deliverable directly against `EXECUTION_BUDGET`.

### 3. Live Visual Inspection

Spend the core iteration loop observing and exercising the live deliverable like a real user:

1. Render or capture representative frames across key viewports, camera angles, lighting conditions, and interactive states, zooming in on focal surfaces, edges, typography, and motion seams.
2. Play through or drive the real interactive flow end to end; verify visual liveness (non-blank, non-NaN frames; zero shader, GPU, console, or network errors; frame pacing within `EXECUTION_BUDGET`, measured on a hardware renderer or reported as not measured).
3. Rank defects by perceptual and experiential impact; when `OUTPUT_MODE` is `apply`, fix the worst composition, readability, lighting, or feel flaws first (when `OUTPUT_MODE` is `report-only`, record the ranked defects without modifying repository files).

### 4. Fresh-Subagent Critique Gate

Treat the working state as a draft. Execute up to `MAX_CRITIQUE_ROUNDS` bounded critique rounds (single read-only critique pass when `OUTPUT_MODE` is `report-only`):

1. **Snapshot baseline:** capture labeled baseline frames or recordings (and record the clean baseline code/asset state when `OUTPUT_MODE` is `apply`).
2. **Fresh-context critique:** dispatch a fresh, uncontaminated subagent reviewer—without author rationale or implementation excuses—to inspect the rendered captures and interactive behavior like a picky domain specialist and list concrete, prioritized flaws.
3. **Focused polish pass:** when `OUTPUT_MODE` is `apply`, implement one tightly scoped polish pass addressing the highest-impact critique items without violating `EXECUTION_BUDGET` or disturbing unmarked elements (when `OUTPUT_MODE` is `report-only`, stop here and emit the prioritized critique plus concrete remediation plan).
4. **Blind A/B comparison (`OUTPUT_MODE: apply`):** capture updated frames under identical camera, viewport, and seed conditions and have two fresh reviewers compare them, each in the opposite order and neither knowing which is the baseline; a split is a tie. Keep the revision only if both choose it without performance or correctness regressions; otherwise revert to the baseline and stop early.

### 5. Evidence Report

Conclude with a factual report covering:

- Locked `EXECUTION_BUDGET`, active `OUTPUT_MODE`, and any cross-source reference contradictions identified in Step 1.
- Each critique round run (accepted, reverted, or report-only) with before/after visual evidence and performance or liveness proof.
- Remaining visual, compositional, or interaction weaknesses and anything that could not be verified programmatically.
