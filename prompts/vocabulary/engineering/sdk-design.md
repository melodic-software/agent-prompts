# SDK Design

## Type-Driven Correctness

- Parse, don't validate
- Algebraic data types (ADTs)
- Discriminated unions over boolean flags
- Typestate pattern
- Phantom types
- Newtype and branded domain identifiers
- Explicit optionality and result types
- Exhaustive variant matching
- Boundary input refinement

## Ergonomic Interface Craft

- Pit of Success
- Principle of Least Astonishment (POLA)
- Progressive disclosure in APIs
- Composable escape hatches
- Orthogonality and composability
- Naming symmetry (`open`/`close`, `encode`/`decode`)
- Functional options pattern
- Typed parameter objects
- Fluent builders vs. immutable constructors
- Sensible zero-values
- Convention over configuration
- Explicit side-effect and I/O injection boundaries
- Composable request/response middleware and interceptors
- Pluggable HTTP and RPC transport abstraction
- Pluggable credential and token-refresh hooks

## Public Surface Discipline

- Hyrum's Law
- Minimal stable public surface
- Strict encapsulation
- Source vs. binary compatibility (ABI)
- Minimal-dependency core
- Tree-shakeability

## Client Runtime Discipline

- Lazy async pagination iterators
- Safe idempotent retry with jittered backoff
- Cancellation-token propagation
- Deadline and timeout propagation
- Deterministic resource cleanup (RAII, scoped disposal)
