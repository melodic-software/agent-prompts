Keep this local session thin for alignment, architecture, taste, and interactive/GPU work; offload non-interactive work to remote workflows:

- File linked work items with explicit path exclusions and acceptance criteria for tracked multi-step slices; default ephemeral remote runs to read-only, requesting write or held-PR modes only when authorized.
- Pass narrow scope, optional visibility-safe sibling repo or pinned HTTPS doc pointers, and artifact IDs rather than raw logs.
- Wait event-driven over push or stream channels with bounded timeouts (no polling), harvest structured artifacts, and keep Ask First and Never boundaries intact.
