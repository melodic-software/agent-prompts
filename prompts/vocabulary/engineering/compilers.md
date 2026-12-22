# Compilers

## Front-End and Intermediate Representations

- Lexical analysis (tokenization) and parsing (LL, LR, Pratt)
- Abstract syntax tree (AST) and concrete syntax tree (CST)
- Name resolution and symbol tables
- Incremental query-based compilation architectures
- Semantic analysis and lowering passes
- Intermediate representation (IR)
- Control-flow graph (CFG) and basic blocks
- Dominator trees and dominance frontiers
- Static Single Assignment (SSA) form and phi nodes
- Sea-of-nodes IR
- Continuation-passing style (CPS) IR
- Defunctionalization and closure conversion
- Monomorphization vs. type erasure

## Scalar and Loop Optimizations

- Constant folding and constant propagation
- Copy propagation and common subexpression elimination (CSE)
- Global value numbering (GVN)
- Partial redundancy elimination (PRE)
- Dead code elimination (DCE) and unreachable code removal
- Function inlining and devirtualization
- Tail-call optimization (TCO)
- Escape analysis and scalar replacement of aggregates (SROA)
- Points-to and alias analysis for memory disambiguation
- Loop-invariant code motion (LICM)
- Loop unrolling, loop fusion, loop tiling (blocking), and strength reduction
- Auto-vectorization and polyhedral loop optimization
- Equality saturation and e-graphs

## Code Generation and Verification

- Instruction selection (tree tiling, DAG matching)
- Instruction scheduling and software pipelining
- Register allocation (graph coloring, linear scan)
- Register spilling and live-range splitting
- Peephole optimization
- Calling conventions, stack frames, and ABI layout
- DWARF debug metadata and dynamic linking (PLT / GOT)
- Link-Time Optimization (LTO)
- Profile-Guided Optimization (PGO)
- Translation validation and verified compilation

## Runtime and Adaptive Compilation

- Ahead-of-Time (AOT) vs. Just-in-Time (JIT) compilation
- Tiered compilation (interpreter, baseline JIT, optimizing JIT)
- Method-based vs. tracing JIT compilation
- On-Stack Replacement (OSR)
- Speculative optimization and deoptimization (bailouts)
- Inline caching and polymorphic inline caches (PICs)
- Bytecode virtual machines (stack vs. register VMs)
