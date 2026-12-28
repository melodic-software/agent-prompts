# Build Run-Verification Skill

Detect an application's runtime archetype (including interactive games and real-time simulations), cold-start it cleanly in an isolated environment, verify a real end-to-end user-facing interaction, and codify or maintain deterministic startup, readiness polling, port-scoped teardown, a Repo-Local Feature Map, and observed-only gotchas in a reusable verification guide and smoke script.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/build-run-verification-skill/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_SCOPE` | `current repository` | `current repository` or explicit application, service, or package path |
| `OUTPUT_FORMAT` | `repository verification guide + smoke script` | `repository verification guide + smoke script` \| `verification guide only` \| `smoke script only` |
| `MODE` | `create` | `create` \| `maintain` |

## Execution Notes

- **New or undocumented project (default):** Run with `MODE: create` to discover how the app truly boots from cold state, prove a live user-facing flow, and leave behind a checked-in verification guide, Repo-Local Feature Map, and repeatable smoke script.
- **Drift maintenance without masking regressions:** Set `MODE: maintain` after intentional route, UI, or control changes to reconcile existing Feature Map entries and smoke checks against live behavior while failing loudly on unintended regressions.
- **Interactive game or real-time simulation:** Detects canvas/GPU loops and fixed-tick engines, polls scene-ready or `tick > 0` signals, records exact control schemes and interaction thresholds in the Feature Map, and checks non-blank, non-NaN frames with zero shader/GPU/console errors.
- **Monorepo sub-package:** Set `TARGET_SCOPE` to a specific workspace directory (such as `apps/web` or `services/api`) to build a focused verification harness for that service.
- **Documentation-only refresh:** Set `OUTPUT_FORMAT: verification guide only` when a smoke script already exists and you only want live-verified run documentation.
