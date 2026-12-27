Keep this local session thin for alignment, architecture, taste, and interactive/GPU work; offload non-interactive work to cloud workflows:

- File structured issue trees via `gh preflight issue tree` (native Issue Types, Issue Fields, Sub-Issues, Blocked-By) or `cloud-delegate delegate`; trigger ad-hoc runs (`readonly`, `draft-pr`, `pr --hold --watch`) via `gh preflight dispatch` or `cloud-delegate dispatch`.
- Pass narrow scope, path exclusions, optional same-owner `--context-repo` or HTTPS `--prefetch-url`, and artifact pointers rather than raw logs.
- Wait event-driven (`cloud-delegate await`, `--watch`, or push/SSE, no polling), fetch structured artifacts via `cloud-delegate`, and keep Ask First and Never boundaries intact.
