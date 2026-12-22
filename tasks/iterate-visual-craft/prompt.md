## Parameters

- `TARGET_DELIVERABLE`: `interactive prototype or visual scene` (`interactive prototype or visual scene` or explicit app, scene, UI flow, or asset path)
- `EXECUTION_BUDGET`: `real-time 60fps` (`real-time 60fps` | `interactive web` | `offline quality-first render`)
- `MAX_CRITIQUE_ROUNDS`: `2` (positive integer bounding fresh-subagent critique and blind A/B comparison rounds)
- `REFERENCE_ARTIFACTS`: `none` (`none` or attached sketches, wireframes, style tiles, screenshots, or marked-up diffs)
- `OUTPUT_MODE`: `apply` (`apply` | `report-only`)

## Prompt

Iteratively build or refine `TARGET_DELIVERABLE` under `EXECUTION_BUDGET`, grounding changes in `REFERENCE_ARTIFACTS`, live visual inspection, bounded fresh-subagent critique (`MAX_CRITIQUE_ROUNDS`), and blind A/B baseline verification according to `OUTPUT_MODE`.

### 1. Inspect Raw References and Resolve Contradictions

Before writing or editing code, inspect every raw visual input in `REFERENCE_ARTIFACTS` (sketches, wireframes, style tiles, screenshots, marked-up diffs) directly alongside the current deliverable:

1. Cross-check all sources and report concrete contradictions ("what does not match up?") across sketches, specs, existing assets, and live output before authoring.
2. When applying mid-flight markups or localized visual feedback, explicitly preserve unmarked regions and retain the established pass or layout structure unless redesign is requested.

### 2. Lock Execution Budget and Ship a Rough Vertical Pass

Lock `EXECUTION_BUDGET` upfront so rendering, geometry, animation, and UI choices stay in one consistent paradigm:

- **`real-time 60fps`:** stay within interactive frame-time and memory budgets using real-time rendering, animation, and responsive input loops rather than offline-only techniques.
- **`interactive web`:** prioritize smooth layout, paint, typography, responsive viewports, and accessible interaction states without layout shift or jank.
- **`offline quality-first render`:** prioritize physical and perceptual fidelity, lighting accuracy, and detail over interactive frame rate.

Build a rough but complete end-to-end vertical pass first—establishing silhouette, composition, lighting hierarchy, and core interaction—before investing in secondary polish.

### 3. Render, Zoom, Play, and Fix Worst Defects First

Spend the core iteration loop observing and exercising the live deliverable like a real user:

1. Render or capture representative frames across key viewports, camera angles, lighting conditions, and interactive states, zooming in on focal surfaces, edges, typography, and motion seams.
2. Play through or drive the real interactive flow end to end; verify visual liveness (non-blank, non-NaN frames; zero shader, GPU, console, or network errors; healthy frame pacing within `EXECUTION_BUDGET`).
3. Rank defects by perceptual and experiential impact and fix the worst composition, readability, lighting, or feel flaws first.

### 4. Fresh-Subagent Picky Critique and Blind A/B Baseline Gate

Treat the first complete working pass as a first draft. Execute up to `MAX_CRITIQUE_ROUNDS` bounded polish rounds:

1. **Snapshot baseline:** capture labeled baseline frames or recordings (and record the clean baseline code/asset state).
2. **Fresh-context critique:** dispatch a fresh, uncontaminated subagent reviewer—without author rationale or implementation excuses—to inspect the rendered captures and interactive behavior like a picky domain specialist and list concrete, prioritized flaws.
3. **Focused polish pass:** when `OUTPUT_MODE` is `apply`, implement one tightly scoped polish pass addressing the highest-impact critique items without violating `EXECUTION_BUDGET` or disturbing unmarked elements (when `OUTPUT_MODE` is `report-only`, stop after producing the prioritized critique and concrete remediation plan).
4. **Blind A/B comparison:** capture updated frames under identical camera, viewport, and seed conditions and compare baseline vs. candidate blindly; keep the revision only if it demonstrably beats the baseline without performance or correctness regressions—otherwise revert to the baseline and stop early.

### 5. Report Evidence and Remaining Weaknesses

Conclude with a concise, factual report covering:

- Locked `EXECUTION_BUDGET` and any cross-source reference contradictions resolved in Step 1.
- Each critique round run (accepted or reverted) with before/after visual evidence and performance or liveness proof.
- Remaining visual, compositional, or interaction weaknesses and anything that could not be verified programmatically.
