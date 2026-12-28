# Quality Verification

Test engineering, performance testing, adversarial verification, static program analysis, deterministic debugging, and formal invariant proofs.

## Vocabulary Index

### Verification

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Testing | [testing.md](testing.md) | Universal | `adversarial-testing`, `code-craft`, `continuous-integration`, `debugging`, `performance-testing` | TDD, exploratory charters, pairwise arrays, test doubles, behavioral/contract coverage, hermetic fixtures, repo-local Feature Maps, agent-in-the-loop verification, and static screenshots vs. runtime execution proof |
| Performance Testing | [performance-testing.md](performance-testing.md) | Universal, Backend | `testing`, `runtime-performance`, `reliability`, `observability` | Workload models, load/stress/soak/spike/breakpoint tests, coordinated omission, saturation analysis, and regression gates |
| Adversarial Testing | [adversarial-testing.md](adversarial-testing.md) | Universal, Backend | `testing`, `security`, `security-operations`, `formal-methods`, `distributed-systems` | Fuzzing, property-based testing, mutation testing, fault injection, and deterministic simulation testing |
| Debugging | [debugging.md](debugging.md) | Universal | `observability`, `testing`, `runtime-performance`, `concurrency`, `incident-management` | Root-cause isolation, deterministic reproduction, bisection, hypothesis testing, runtime sanitizers, and diagnostics |

### Formal Rigor

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Static Analysis | [static-analysis.md](static-analysis.md) | Universal | `compilers`, `programming-languages`, `security`, `continuous-integration` | Abstract interpretation, dataflow/taint analysis, linters, enforcement ratchets, and SAST/SCA gates |
| Formal Methods | [formal-methods.md](formal-methods.md) | Backend, Distributed | `distributed-systems`, `concurrency`, `adversarial-testing`, `programming-languages` | Design by contract, model checking, temporal logic, SMT solvers, and invariant proofs |
