# Continuous Integration

## Version Control and Branching Discipline

- Trunk-Based Development (TBD)
- Short-lived feature branches
- Small integration batches
- Isolated worktrees and branch hygiene
- Merge queues and speculative merge trains
- Conventional Commits
- Linear atomic commit history
- Protected default branches and green-main discipline

## Hermetic and Reproducible Builds

- Hermetic builds
- Bit-for-bit reproducible builds
- Content-addressed build caching
- Remote Build Execution (RBE)
- Affected-target dependency-graph builds
- Dependency lockfiles
- Pinned toolchain versions
- Monorepo vs. polyrepo orchestration
- Ephemeral clean-slate CI runners

## Pipeline Architecture and Feedback

- Continuous Integration (CI)
- Tiered verification pipelines (PR vs. main vs. nightly)
- Seconds-scale pre-commit and pre-push hook budgets
- Parallel test sharding and fan-out execution
- Declarative pipeline-as-code
- Thin CI wrappers over standalone testable scripts
- Cache-key invalidation hygiene
- Artifact retention lifecycles
- Auto-cancellation of superseded runs

## Supply-Chain and Build Integrity

- SLSA provenance levels
- Cryptographic artifact signing
- Build attestation
- Signed commits and release tags
- Short-lived federated OIDC credentials
- Automated dependency vulnerability scanning
- Minimal non-root reproducible build images
