# Cloud-First Local Orchestration

Run when operating a local session as a thin human-in-the-loop orchestrator across local and remote/cloud work through a configured delegation CLI or MCP seam. Standing `Always`, `Ask First`, and `Never` boundaries govern every dispatched run without restatement.

## Local vs Cloud Boundary

- **Keep local:** interactive human alignment and interviews, visual taste and rapid UI prototyping, and GPU- or host-bound hardware tasks.
- **Offload to remote/cloud:** broad codebase exploration, cross-repository reads, external research, scheduled or on-demand gardening and performance scans, and scoped implementation or verification runs.

## Step 1: Probe Headroom and Targets

1. Check local host headroom, `Peer overlap:`, and the configured delegation seam's allowlisted repositories, permitted workflows, and event-stream support before queuing heavy local or remote work.
2. Report missing allowlist entries, workflow refusals, or credential errors verbatim instead of widening allowlists or working around refusals.
3. Done when: target repositories, permitted workflows, and local vs. remote placement for each slice are confirmed.

## Step 2: Decompose and Dispatch

1. Pick the narrowest execution shape for each remote slice:
   - **Tracked multi-step work:** Validate contracts locally and file linked parent/child work items with explicit path exclusions, dependencies, and acceptance criteria before triggering automated implementation runs.
   - **Ephemeral read-only, draft-PR, or held-PR runs:** Default to read-only dispatch; request write or PR-creating modes only when the task authorizes those effects, validating repository capability schemas fail-fast and failing closed if the active seam restricts dispatch.
2. Attach optional context inputs only when needed and within visibility bounds: same-owner sibling repository references (omitting private repos on public targets) and allowlisted or commit-pinned HTTPS documentation URLs fetched into an untrusted-content fence.
3. Pass narrow task instructions and issue/PR artifact pointers rather than pasting raw logs into local context.
4. Done when: every remote slice has a recorded issue, PR, or workflow run ID and zero unapproved side effects were started.

## Step 3: Park Event-Driven

1. Wait for completion over push or stream channels (event stream, SSE console, or watch command) with a bounded timeout instead of sleeping and polling in a loop.
2. Continue unblocked local alignment, prototyping, or review work while remote runs execute; re-check live status only on wakeups or timeout.
3. Done when: each awaited run reaches a terminal outcome or surfaces an actionable timeout or failure state.

## Step 4: Harvest Artifacts and Synthesize

1. Fetch structured run, issue, or PR artifacts through the delegation seam rather than scraping raw runner logs.
2. Present a concise decision brief to the human with clickable links to each issue, PR, workflow run, preview deployment, and status view, honoring stop-only rules on untrusted content and naming the exact next decision or sign-off needed.
3. Done when: every completed slice is grounded in artifact evidence and the next human decision or remote dispatch is clear.
