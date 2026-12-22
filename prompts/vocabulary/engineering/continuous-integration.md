# Continuous Integration

## Version Control and Branching Discipline

- Trunk-Based Development (TBD)
- Short-lived feature branches
- Small integration batches
- Isolated worktrees and branch hygiene
- Merge queues, speculative merge trains, and batch bisection on failure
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
- Build-matrix pruning and path-filtered workflow triggers
- Declarative pipeline-as-code
- Thin CI wrappers over standalone testable scripts
- Cache-key invalidation hygiene
- Artifact retention lifecycles
- Auto-cancellation of superseded runs

## Runner Isolation and Credential Mechanics

- Short-lived federated OIDC credentials
- Signed commits and release tags
- Ephemeral runner secret scoping and egress confinement
- Trusted workflow-definition separation from untrusted PR code
