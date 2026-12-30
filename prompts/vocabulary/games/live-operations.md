# Live Operations

## Patch Delivery

- Data-driven hotfixes vs. binary client patches
- Binary delta and chunked CDN patch distribution
- Patch-friendly packaging (group files by level or feature and keep their order fixed, so a small change makes a small download; compare two builds to check)
- Rolling fleet deploys and version-skew compatibility windows
- Canary rollouts and automated crash-rate rollback triggers
- Rollback, three meanings (an older build goes live, player data returns to a backup and later progress is lost, or netcode rewinds and replays; state which)
- Server-side kill switches and remote feature-flag rollbacks (switching off may not undo what was saved while it was on)
- Incident postmortems, player compensation, and clear patch notes

## Live Tuning

- Remote tunable balance tables and cohort experiments (a service overrides shipped values; ship full defaults, and log the active set with each fault report)
- Live-service seasonal cadence vs. major update, with sustainable content buffers (new things at a regular pace, made with systems the game already has, vs. a rarer change that brings new or expanded systems)
- Telemetry-informed balance tuning and A/B guardrail validation
- Public test realms / PTR and experimental opt-in branches
- Shard and realm merge atomicity with conflict resolution
- Matchmaker queue liquidity and backfill thresholds

## Modding Preservation

- Sandboxed modding APIs and deterministic mod-load ordering (each public name is a promise, so version it; record active mods in saves and fault reports)
- User-generated content / UGC moderation and asset validation
- Offline-mode resilience and local-save portability
- Dedicated-server binary release for community hosting
- End-of-life / EOL sunset planning and archival preservation
