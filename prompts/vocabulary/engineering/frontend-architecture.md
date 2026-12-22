# Frontend Architecture

## Rendering Models and Hydration

- Client-Side Rendering (CSR) vs. Server-Side Rendering (SSR)
- Static Site Generation (SSG) and Incremental Static Regeneration (ISR)
- Streaming SSR with out-of-order HTML chunk flushing
- Suspense boundaries and deferred HTML shell streaming
- Partial, selective, and progressive hydration
- Islands architecture (static HTML shell with isolated interactive islands)
- Resumability (serialized execution state without eager replay hydration)
- Server-only vs. client-interactive module boundary separation
- Serialization contracts across the server-to-client component seam
- Hydration mismatch detection and SSR/client markup parity
- Edge-rendered HTML personalization and stale-shell streaming

## Reactivity, Component Trees, and Styling

- Fine-grained reactive signals (push-pull dependency graphs)
- Glitch-free topological signal evaluation
- Virtual DOM diffing and keyed list reconciliation
- Subtree memoization and structural reference stability
- Unidirectional data flow vs. bidirectional state bindings
- Render-phase purity and side-effect lifecycle isolation
- Context propagation scoping and subscription tearing prevention
- Error boundaries and localized fault-containment subtrees
- CSS cascade layers (`@layer`) and specificity-ceiling discipline
- Scoped stylesheets vs. atomic utility CSS vs. zero-runtime extraction

## State, Async Caching, and Local-First Sync

- Server-owned async state vs. ephemeral UI state vs. URL state
- Client query caches with request deduplication and background refetch
- `stale-while-revalidate` client cache lifecycles and window-focus refresh
- Normalized entity stores vs. document-keyed cache invalidation
- Optimistic UI mutations with rollback reconciliation
- In-flight mutation queuing and server-reconciled cache settlement
- Request waterfall elimination via parallel hoisted route loaders
- Local-first client databases (`IndexedDB` / OPFS) with CRDT sync relays
- Offline mutation outboxes, idempotent replay, and conflict surfacing
- Cross-tab state sync (`BroadcastChannel` and shared-storage locks)

## Routing, Bundling, and Composition

- Nested layout routing and parallel route segments
- Type-safe URL search-parameter schemas and history state
- Route-based and interaction-triggered code splitting (dynamic `import()`)
- Predictive route and data prefetching (hover, viewport, intent)
- ES module static analysis, side-effect flags, and dead-code tree shaking
- Micro-frontend composition (build packages, runtime federation, iframes)
- Cross-micro-frontend contract seams (shell routing, custom events, tokens)
- Client bundle dependency deduplication and shared-runtime singletons
