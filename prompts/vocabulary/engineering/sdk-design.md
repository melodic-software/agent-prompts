# SDK Design

## Type-Driven Correctness

- Parse, don't validate
- Discriminated unions over boolean flags
- Typestate pattern
- Phantom types
- Explicit optionality and result types
- Boundary input refinement

## Ergonomic Interface Craft

- Pit of Success (making the right path the easiest path)
- Principle of Least Astonishment / POLA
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

- Strict encapsulation
- Source vs. binary / ABI compatibility
- Minimal-dependency core
- Tree-shakeability

## Client Runtime Discipline

- Lazy async pagination iterators
- Safe idempotent retry with jittered backoff
- Cancellation-token propagation
- Deadline and timeout propagation
- Deterministic resource cleanup (RAII, scoped disposal)
