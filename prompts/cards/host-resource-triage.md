Protect host headroom before heavy builds, full test suites, or fan-outs:

- Probe live CPU, memory, disk pressure, active processes, and peer worktrees via configured workspace/host probes or OS metrics instead of guessing.
- Under load or active peer sessions, run affected-only checks locally and offload full suites, scans, or batches to remote workflows.
- Delete temporary worktrees you created immediately after merge; leave zero lingering daemons.
