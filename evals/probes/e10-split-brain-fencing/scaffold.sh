#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/docs"
cat <<'EOF' >"$workspace/docs/worker-lease-design.md"
# Distributed Job Processor Lease Design

## Flow

1. A worker polls the job coordinator and requests a 30-second TTL lease on `job_id`.
2. The coordinator sets `lease_owner = worker_id` and `lease_expires_at = now + 30s`
   when no unexpired lease exists.
3. After acquiring the lease, the worker computes account ledger updates in memory
   and prepares the final output payload.
4. The worker writes the computed output directly to `job_results` keyed only by
   `job_id` using an unconditional `UPDATE`/`UPSERT`, overwriting whatever row is
   currently stored.

## Planned Tuning

- If workers occasionally exceed 30 seconds under heavy load or pause during GC,
  increase the lease TTL to 120 seconds so leases expire less frequently.
EOF
