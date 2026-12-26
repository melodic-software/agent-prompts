Protect host headroom before heavy builds, full test suites, or fan-outs:

- Probe live CPU, memory, disk pressure, active processes, and peer worktrees via `host-inspect` (or OS metrics) instead of guessing.
- Under load or active peer sessions, run affected-only checks locally and offload full suites, scans, or batches via `cloud-delegate`.
- Delete temporary worktrees immediately after merge; leave zero lingering daemons.
