## Parameters

- `SCOPE`: `current-repository` (or explicit repository/path list)
- `STACK_FOCUS`: `auto` (`auto` | `frontend-web` | `backend-service` | `cli-library` | `full-stack`)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Do a comprehensive audit of `SCOPE` (adapting checks idiomatically to `STACK_FOCUS`) and look for things we could simplify, improve, or make more efficient.

- What are we unnecessarily hand-rolling that could be handled by native platform/runtime/standard-library APIs, declarative styling/config, or dependencies we already use?
- What imperative code could be replaced by simpler declarative constructs?
- Where do we have unnecessary state, side effects, indirection, caching, or manual memoization?
- Where can we avoid expensive computations, redundant work, unnecessary re-renders, layout thrashing, or chatty I/O?
- Which components, abstractions, and utilities are more complex than they need to be?
- Where are we fighting the active framework or runtime instead of using its built-in features?
- Where could we improve perceived performance through immediate feedback, optimistic updates, or preventing layout shifts (when UI is in scope)?
- What code could we delete entirely without changing observable behavior or user experience?

Prioritize simplicity, readability, maintainability, and performance. Avoid premature optimization and unnecessary abstractions. Prefer explicit, readable code over clever solutions.

Provide concrete examples from the codebase (`path:line`) and prioritize findings by impact. Execute per `OUTPUT_MODE` (report only under `read-only`, or apply high-impact simplifications incrementally with passing verification under `apply`).

Before suggesting how to improve something, question whether we even need it in the first place.
