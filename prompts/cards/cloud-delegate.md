Keep this local session thin for alignment, architecture, taste, and interactive/GPU work; offload non-interactive work to cloud workflows:

- Delegate research, scans, prototypes, and scoped implementation via harness-agnostic `cloud-delegate`.
- Pass narrow scope, path exclusions, optional same-owner `--context-repo` or HTTPS `--prefetch-url`, and artifact pointers rather than raw logs.
- Wait event-driven (`cloud-delegate await` or push/SSE, no polling), fetch artifacts, and keep Ask First and Never boundaries intact.
