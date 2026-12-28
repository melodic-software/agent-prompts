## Parameters

- `APP_TARGET`: `local-dev-server` (or explicit app URL / route list)
- `VIEWPORTS`: `mobile,desktop` (comma-separated viewport widths or presets that cover both narrow mobile and desktop)
- `NETWORK_PROFILE`: `slow-no-cache` (`slow-no-cache` | `fast-3g-no-cache` | `<latency ms, download kbps, upload kbps>`)
- `OUTPUT_MODE`: `apply` (`read-only` | `apply`)
- `HARNESS_OVERLAY`: `auto` (`auto` | `none` | explicit overlay path or URL — if this prompt was loaded from a local checkout or remote starter alongside `harnesses/<slug>.md`, apply the matching runtime overlay; on raw copy-paste into an unrelated repository, do not search the target repository for `harnesses/` and instead use your runtime's native browser automation, throttling, and recording capabilities directly)

## Prompt

Load every page in `APP_TARGET` with `NETWORK_PROFILE` (throttled connection and browser cache disabled) across `VIEWPORTS`.

1. **Detect load and interaction shifts:** Record every layout shift (CLS)—content jumping when fonts, images, or async data arrive, controls moving right before click, and text changing width when dynamic numbers update. Then click through all primary user flows and check for post-interaction shifts as well, not just initial page load.
2. **Fix root causes:** Under `read-only`, report every recorded shift (`path:line` or component), CLS score, and root-cause remediation plan without editing files; under `apply`, fix the underlying cause of each shift, not the symptom—reserve layout space, declare explicit dimensions or aspect ratios, use tabular numerals (`tabular-nums`), configure font fallbacks/metrics, and keep loading skeletons the exact size of the rendered content they replace.
3. **Prove every fix (under `apply`):** Capture secret-scrubbed before and after video recordings (and CLS measurements) for every fix so each eliminated jump is visually verifiable, and report a concise list of what changed (`path:line`) and why.
