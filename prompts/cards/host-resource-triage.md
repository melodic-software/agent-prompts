Protect the local workstation before launching heavy builds, full test suites, or multi-agent fan-outs, or whenever commands drag:

- Probe live CPU, memory, disk pressure, active processes, and concurrent peer worktrees via `host-inspect` (or OS metrics) instead of guessing host headroom.
- Under pressure or active peer sessions, run only targeted affected checks locally and offload full suites, scans, or parallel batches to cloud workflows (`cloud-delegate`).
- Clean up temporary worktrees immediately after merge and leave zero lingering background daemons.
