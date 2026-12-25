Keep this local session thin for human alignment, architecture, taste, and interactive or GPU work. Offload non-interactive work to cloud workflows:

- Delegate codebase exploration, external research, scans, prototypes, and scoped implementation via a harness-agnostic CLI or MCP seam (`cloud-delegate`).
- Pass narrow scope, explicit path exclusions, and issue or PR artifact pointers instead of pasting raw logs locally.
- Wait event-driven (`cloud-delegate await` or a push/SSE event stream) rather than polling, then fetch structured artifacts to drive the next human decision.
- Keep standing Ask First and Never boundaries intact across every cloud run.
