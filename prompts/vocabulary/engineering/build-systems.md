# Build Systems

## Build Graphs and Dependency Semantics

- Directed Acyclic Build Graph (DAG) scheduling and critical-path depth
- Cyclic dependency detection and acyclic module-boundary enforcement
- Configuration transitions separating host tool and cross-target subgraphs
- Applicative (static) vs. monadic (dynamic) build dependencies
- Fine-grained target decomposition vs. coarse compilation-unit blast radius
- Incremental rebuild minimality (re-executing strictly dirty dependents)
- Early cutoff (output-hash change suppression halting downstream rebuilds)
- Content-addressed action digests vs. filesystem mtime invalidation
- Verifying traces (hash-checked replay) vs. constructive remote traces
- Demand-driven query memoization and self-adjusting build computation
- Dynamic dependency discovery (compiler depfiles and header-scan tracking)
- Action-graph caching vs. artifact-graph caching separation

## Hermeticity, Sandboxing, and Remote Execution

- Hermetic action sandboxing (mount isolation, network denial, explicit inputs)
- Declared toolchain sysroots, pinned compilers, and cross-compile triples
- Deterministic outputs (`SOURCE_DATE_EPOCH`, path remapping, sorted archives)
- Independent double-build bitwise diffing for reproducibility checks
- Remote execution action workers and Content-Addressable Storage (CAS)
- Digest-based upload deduplication and remote cache hit-rate optimization
- Build-without-the-bytes (lazy remote artifact materialization)
- Local-vs.-remote execution racing and dynamic scheduler fallback
- Non-hermeticity leak detection (env scrubbing, undeclared access audits)
- Action-cache poisoning defense via immutable digest-verified remote writes
- Build profiling traces (critical-path flamecharts and worker starvation)

## Linking, Bundling, and Code Generation

- Linker pipeline stages (symbol resolution, section merging, relocation)
- Static archives vs. shared libraries, symbol visibility, and `RPATH`
- Symbol interposition, weak symbols, and link-order resolution hazards
- Incremental linking and parallel multithreaded relocation passes
- Section dead-stripping (linker GC) and Identical Code Folding (ICF)
- Full vs. Thin Link-Time Optimization (ThinLTO) parallel module summaries
- Split debug symbols and debug-info fission reducing linker memory pressure
- Frontend module-graph bundling, chunk splitting, and hashed manifests
- Deterministic code-generation stages (IDL, parser tables, schema bindings)
- Precompiled headers, module interfaces, and interface-first pipelining

## Dependency Resolution and Monorepo Scale

- Minimal Version Selection (MVS) vs. conflict-driven (PubGrub), SAT-based, and backtracking resolvers
- Diamond dependency conflicts, unification, and multi-version isolation
- Strict direct-dependency visibility preventing phantom transitive imports
- Workspace hoisting vs. content-addressed symlinked package stores
- Cryptographic lockfile integrity pins and vendored offline mirrors
- Monorepo workspace affected-target pruning from VCS reverse-dep closures
- Automated build-file generation and layering-check visibility linting
- Large-Scale Changes (LSCs) sharded into automated migration batches
- AST-based and type-aware automated codemods with idempotent verification
