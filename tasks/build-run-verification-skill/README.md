# Build Run-Verification Skill

Detect an application's runtime archetype, cold-start it cleanly in an isolated environment, verify a real end-to-end user-facing interaction, and codify deterministic startup, readiness polling, port-scoped teardown, and observed-only gotchas into a reusable verification guide and smoke script.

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
| `TARGET_SCOPE` | `current repository` | `current repository` or explicit app, package, or service path |
| `OUTPUT_FORMAT` | `repository verification guide + smoke script` | `repository verification guide + smoke script` \| `verification guide only` \| `smoke script only` |

## Execution Notes

- **New or undocumented project (default):** Run with defaults to discover how the app truly boots from cold state, prove a live user-facing flow, and leave behind a checked-in verification guide plus a repeatable smoke script.
- **Monorepo sub-package:** Set `TARGET_SCOPE` to a specific workspace directory (such as `apps/web` or `services/api`) to build a focused verification harness for that service.
- **Documentation-only refresh:** Set `OUTPUT_FORMAT: verification guide only` when a smoke script already exists and you only want live-verified run documentation.
