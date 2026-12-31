# Release Engineering

## Delivery Pipelines

- Continuous Delivery vs. Continuous Deployment
- Immutable build artifacts (build once, promote everywhere)
- Environment promotion pipelines (dev, staging, production)
- Artifact registries and immutable digest pinning
- Release trains vs. continuous on-demand flow
- Small batch delivery
- Deployment-freeze anti-pattern
- Release readiness checklists
- Automated post-deploy smoke verification

## Progressive Delivery

- Feature flags (release, operational, experiment, permission)
- Operational kill switches
- Feature-flag ownership and expiry hygiene
- Dead-flag pruning
- Canary releases (a few users get the new version first; in monitoring a canary is a scripted check, in security a planted bait)
- Automated Canary Analysis / ACA
- Automated SLO burn-rate rollback gates
- Blue-green deployments
- Rolling updates with surge and unavailable budgets
- Ring, cell-based, and multi-region wave rollouts with soak windows
- Dark launching and traffic shadowing (parallel run)

## Safe Evolution

- Zero-downtime schema and contract migrations
- Expand-and-contract pattern (parallel change)
- Dual-read and dual-write migration windows
- Instant rollback vs. forward-fix strategy
- Rollback readiness verification
- Backward-compatible persistence checks
- Client-server version skew recovery (chunk retention and stale-asset reload)
- Forced-upgrade client version floors (`min_supported_version`)
- Scream tests (traffic-gated brownout retirement before removal)
- Graceful deprecation and sunset windows
- Sunset tombstone archival and End-of-Life / EOL retirement

## Release Versioning

- Semantic Versioning / SemVer
- Calendar Versioning / CalVer
- Pre-release identifiers and release candidates
- ABI and symbol versioning for binary compatibility
- Automated release-notes generation
- Long-Term Support / LTS branches and backport cherry-pick drift hygiene

## Delivery Metrics

- DORA Deployment Frequency
- DORA Lead Time for Changes
- DORA Change Failure Rate / CFR
- DORA Failed Deployment Recovery Time (formerly MTTR)
- DORA Rework Rate
