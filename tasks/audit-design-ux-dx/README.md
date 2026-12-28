# Audit Design, UI, UX, Accessibility, and DX

Perform an evidence-based, platform-agnostic audit of interfaces, design systems, UX flows, accessibility, APIs, CLIs, and documentation—mapping every severity-ranked (`P0`–`P3`) finding to the exact violated visual, cognitive, accessibility, or DX principle with concrete remediation.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-design-ux-dx/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit UI screens, components, design artifacts, APIs, CLIs, docs, or repository paths |
| `DOMAINS` | `all` | `all` \| `visual-ui` \| `ux-a11y` \| `ui-ux-a11y` \| `dx-api` |
| `DESIGN_SYSTEM` | `respect-existing` | `respect-existing` \| `greenfield` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |

## Execution Notes

- **Full product & engineering audit (default):** Leave `DOMAINS: all` and `OUTPUT_MODE: read-only` to get an Executive Assessment, Top 5 interventions, and `P0`–`P3` findings across Visual/UI, UX/a11y, and DX.
- **UI/UX & accessibility review only:** Set `DOMAINS: ui-ux-a11y` (honoring your existing design system by default via `DESIGN_SYSTEM: respect-existing`).
- **SDK, API, or CLI ergonomics review:** Set `DOMAINS: dx-api`.
- **Apply fixes directly:** Set `OUTPUT_MODE: apply` after reviewing or when you want highest-impact `P0`/`P1` fixes implemented with verification.
