# Iterate Visual Craft

Run a bounded visual and interactive craft loop for prototypes, UI flows, 3D scenes, and games: inspect raw references for contradictions, lock the real-time or offline execution budget upfront, ship a rough end-to-end vertical pass, iterate by rendering, zooming, and playing like a real user, and gate polish rounds with a fresh-subagent picky critique plus blind A/B baseline comparison.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/iterate-visual-craft/prompt.md
```

## Attribution

- **Author:** Alex Albert / Addy Osmani (adapted from claude.dev Opus 5.6 Playbook)
- **Date:** 2026-12-21
- **Source:** [claude.dev/blog/getting-the-most-out-of-opus-5-6/](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_DELIVERABLE` | `interactive prototype or visual scene` | `interactive prototype or visual scene` or explicit app, scene, UI flow, or asset path |
| `EXECUTION_BUDGET` | `real-time 60fps` | `real-time 60fps` \| `interactive web` \| `offline quality-first render` |
| `MAX_CRITIQUE_ROUNDS` | `2` | Positive integer bounding fresh-subagent critique and blind A/B comparison rounds |
| `REFERENCE_ARTIFACTS` | `none` | `none` or attached sketches, wireframes, style tiles, screenshots, or marked-up diffs |
| `OUTPUT_MODE` | `apply` | `apply` \| `report-only` |

## Execution Notes

- **Interactive game or 3D scene (default):** Keep `EXECUTION_BUDGET: real-time 60fps` so shaders, geometry, and animation stay within interactive frame budgets rather than drifting into offline-only techniques.
- **UI or design-system polish:** Set `EXECUTION_BUDGET: interactive web` and attach raw wireframes, style tiles, or marked-up screenshots via `REFERENCE_ARTIFACTS`.
- **Offline visual study or still render:** Set `EXECUTION_BUDGET: offline quality-first render` when physical fidelity takes priority over interactive frame rate.
- **Critique-only review:** Set `OUTPUT_MODE: report-only` to run reference contradiction checks and a fresh-context visual critique without modifying repository files.
