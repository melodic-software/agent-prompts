# Claude Code Harness Overlay: Eliminate Layout Shifts

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Browser and DevTools tooling:** Inspect connected MCP browser/Playwright/DevTools servers or local Playwright/Chrome CLI tools in the session to drive every target route with cache disabled, network throttling active, and mobile/desktop viewports configured.
- **CLS measurement and video proof:** Record before/after browser videos or Playwright trace/video captures alongside `PerformanceObserver` (`layout-shift`) diagnostics, scrubbing secrets or personal data before attaching or referencing artifacts.
- **Isolated edits and verification:** Use `EnterWorktree` (or a dedicated feature branch) when `OUTPUT_MODE` is `apply`, run the project's lint and test checks on changed UI files (after any `/simplify` pass, which edits files and runs no tests), and shut down any background dev server before finishing.
