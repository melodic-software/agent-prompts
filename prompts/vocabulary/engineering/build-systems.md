# Build Systems

## Build Graph Semantics

- Directed Acyclic Build Graph scheduling and critical-path depth (DAG)
- Cyclic dependency detection and acyclic module-boundary enforcement
- Configuration transitions separating host tool and cross-target subgraphs
- Applicative vs. monadic build dependencies (static vs. dynamic)
- Fine-grained target decomposition vs. coarse compilation-unit blast radius
- Incremental rebuild minimality (re-executing strictly dirty dependents)
- Early cutoff (output-hash change suppression halting downstream rebuilds)
- Content-addressed action digests vs. filesystem mtime invalidation
- Verifying traces vs. constructive remote traces (hash-checked up-to-dateness vs. stored outputs fetched without re-running the rule)
- Demand-driven query memoization and self-adjusting build computation
- Dynamic dependency discovery (compiler depfiles and header-scan tracking)
- Action-graph caching vs. artifact-graph caching separation

## Hermetic Build Sandboxing

- Hermetic action sandboxing (mount isolation, network denial, explicit inputs)
- Declared toolchain sysroots, pinned compilers, and cross-compile triples
- Deterministic outputs (`SOURCE_DATE_EPOCH`, path remapping, sorted archives)
- Independent double-build bitwise diffing for reproducibility checks
- Non-hermeticity leak detection (env scrubbing, undeclared access audits)

## Remote Build Execution

- Remote execution action workers and Content-Addressable Storage (CAS)
- Digest-based upload deduplication and remote cache hit-rate optimization
- Build-without-the-bytes (lazy remote artifact materialization)
- Local-vs.-remote execution racing and dynamic scheduler fallback
- Action-cache poisoning defense via immutable digest-verified remote writes
- Build profiling traces (critical-path flamecharts and worker starvation)

## Build Output Generation

- Linker pipeline stages (symbol resolution, section merging, relocation)
- Static archives vs. shared libraries, symbol visibility, and `RPATH`
- Symbol interposition, weak symbols, and link-order resolution hazards
- Incremental linking and parallel multithreaded relocation passes
- Section dead-stripping and Identical Code Folding (linker GC, ICF)
- Full vs. Thin Link-Time Optimization parallel module summaries (ThinLTO)
- Split debug symbols and debug-info fission reducing linker memory pressure
- Frontend module-graph bundling, chunk splitting, and hashed manifests
- Deterministic code-generation stages (IDL, parser tables, schema bindings)
- Precompiled headers, module interfaces, and interface-first pipelining

## Dependency Resolution

- Minimal Version Selection / MVS vs. conflict-driven PubGrub, SAT-based, and backtracking resolvers
- Diamond dependency conflicts, unification, and multi-version isolation
- Strict direct-dependency visibility preventing phantom transitive imports
- Workspace hoisting vs. content-addressed symlinked package stores
- Cryptographic lockfile integrity pins and vendored offline mirrors

## Monorepo Scale

- Monorepo workspace affected-target pruning from VCS reverse-dep closures
- Automated build-file generation and layering-check visibility linting
- Large-Scale Changes sharded into automated migration batches (LSCs)
- AST-based and type-aware automated codemods with idempotent verification
