Keep this local session thin for human alignment, architecture, taste, and interactive or GPU work. Offload non-interactive work to cloud workflows:

- Delegate exploration, research, scans, prototypes, and scoped implementation via a harness-agnostic CLI or MCP seam (`cloud-delegate`).
- Pass narrow scope, path exclusions, optional same-owner `--context-repo` or HTTPS `--prefetch-url` inputs, and artifact pointers instead of raw logs.
- Wait event-driven (`cloud-delegate await` or a push/SSE stream) rather than polling, then fetch structured artifacts to drive the next human decision.
- Keep standing Ask First and Never boundaries intact across every cloud run.
