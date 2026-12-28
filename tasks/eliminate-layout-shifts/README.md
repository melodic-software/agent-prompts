# Eliminate Layout Shifts

Load every page and interactive flow under throttled network conditions with cache disabled across mobile and desktop viewports, record every layout shift, fix root causes (dimensions, reserved space, tabular numerals, matched skeletons), and prove each fix with before/after video evidence.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/eliminate-layout-shifts/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/eliminate-layout-shifts/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Emil Kowalski (`@emilkowalski`)
- **Date:** 2026-12-01
- **Source:** [x.com/emilkowalski/status/2127799873571336547](https://x.com/emilkowalski/status/2127799873571336547)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `APP_TARGET` | `local-dev-server` | `local-dev-server` or explicit app URL / route list |
| `VIEWPORTS` | `mobile,desktop` | Comma-separated viewport widths or presets that cover both narrow mobile and desktop |
| `NETWORK_PROFILE` | `slow-no-cache` | `slow-no-cache` \| `fast-3g-no-cache` \| `<latency ms, download kbps, upload kbps>` |
| `OUTPUT_MODE` | `apply` | `read-only` \| `apply` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind native browser throttling, CLS recording, and dev-server lifecycle conventions:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `/browser` or Playwright MCP throttling, WebP/video CLS captures, background daemon dev-server management |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Connected browser/Playwright/DevTools MCP or CLI throttling, trace/video captures, `EnterWorktree` and `/simplify` |
