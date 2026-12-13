# Antigravity Harness Overlay: Eliminate Layout Shifts

Single-runtime capability binding for Antigravity alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Browser automation and DevTools throttling:** Use Antigravity's native browser subagent (`/browser`) or connected browser/Playwright MCP tools to launch the target app, disable browser cache, apply network throttling, and resize across mobile and desktop viewports.
- **CLS measurement and video proof:** Capture browser recordings and WebP/video artifacts plus console `PerformanceObserver` (`layout-shift`) entries before and after each fix, scrubbing tokens, emails, or local paths from captured media.
- **App lifecycle and sandbox boundaries:** Start local dev servers as background daemon commands (requesting unsandboxed execution only when localhost port binding is blocked by the sandbox) and tear down temporary dev servers before closeout.
- **Profile analysis:** When shift root causes involve layout thrashing or render bottlenecks, capture a trace and inspect it with an installed profile-analysis skill if available.
