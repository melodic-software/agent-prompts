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

## Runner Execution and Flake Hygiene

- Ephemeral clean-slate CI runners
- Monorepo vs. polyrepo CI orchestration
- CI build-cache warming and cache-key invalidation hygiene
- Flake quarantine, bounded retry budgets, and deterministic test isolation
- Reproducible container-pinned runner images

## Pipeline Architecture and Feedback

- Continuous Integration (CI)
- Tiered verification pipelines (PR vs. main vs. nightly)
- Seconds-scale pre-commit and pre-push hook budgets
- Preflight checks (fast local contract and gate verification before push)
- Parallel test sharding and fan-out execution
- Test shard vs. test group (one of several piles of tests that run on different machines at once vs. a category of tests that one picks or leaves out)
- Build-matrix pruning and path-filtered workflow triggers
- Declarative pipeline-as-code
- Thin CI wrappers over standalone testable scripts
- Artifact retention lifecycles
- Auto-cancellation of superseded runs

## Runner Isolation and Credential Mechanics

- Short-lived federated OIDC credentials
- Signed commits and release tags
- Ephemeral runner secret scoping and egress confinement
- Trusted workflow-definition separation from untrusted PR code
