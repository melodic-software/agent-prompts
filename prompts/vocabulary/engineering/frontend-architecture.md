# Frontend Architecture

## Rendering Models

- Client-Side Rendering (CSR) vs. Server-Side Rendering (SSR)
- Static Site Generation (SSG) and Incremental Static Regeneration (ISR)
- Multi-Page Application (MPA) vs. Single-Page Application (SPA) hybrid transitions (cross-document View Transitions)
- Hypermedia-driven HTML-over-the-wire partial DOM swapping
- Streaming SSR with out-of-order HTML chunk flushing
- Async render boundaries (eager static shell with deferred streaming fallbacks)
- Partial Prerendering (cached static shell with edge-streamed dynamic holes)
- Partial, selective, and progressive hydration
- Islands architecture (static HTML shell with isolated interactive islands)
- Resumability (serialized execution state without eager replay hydration)
- Server-only vs. client-interactive module boundary separation
- Serialization contracts across the server-to-client component seam
- Hydration mismatch detection and SSR/client markup parity
- Progressively enhanced form actions (native HTTP fallback upgraded to async mutations)
- Progressive enhancement and graceful degradation (baseline HTML/CSS functionality layered with enhanced client capabilities)

## Component Reactivity

- Fine-grained reactive signals (push-pull dependency graphs)
- Glitch-free topological signal evaluation
- Compiler-driven reactivity (compile-time dependency bindings bypassing runtime virtual DOM)
- Virtual DOM diffing and keyed list reconciliation
- Concurrent interruptible rendering with urgent vs. deferrable transition priority lanes
- Subtree memoization and structural reference stability
- Unidirectional data flow vs. bidirectional state bindings
- Render-phase purity and side-effect lifecycle isolation
- Scoped context propagation (avoiding subtree re-render fan-out)
- External-store snapshot consistency preventing concurrent subscription tearing
- Error boundaries and localized fault-containment subtrees

## Styling Architecture

- CSS cascade layers (`@layer`) and specificity-ceiling discipline
- CSS `@scope` proximity scoping (donut scoping with upper and lower DOM bounds)
- Scoped stylesheets vs. atomic utility CSS vs. zero-runtime extraction

## Client State Management

- Server-owned async state vs. ephemeral UI state vs. URL state
- Derived selector-memoized state over redundant mirrored client state
- Client query caches with request deduplication and background refetch
- Client query-cache freshness (`stale-time` vs. eviction retention, focus and reconnect revalidation)
- Normalized entity stores vs. document-keyed cache invalidation
- Optimistic UI mutations with rollback reconciliation
- In-flight mutation queuing and server-reconciled cache settlement
- Request waterfall elimination via parallel hoisted route loaders
- Client-embedded reactive sync-engine stores backed by local persistence relays
- Offline mutation outboxes, idempotent replay, and conflict surfacing
- Cross-tab state sync (`BroadcastChannel`, Web Locks API leader election)

## Client Routing

- Nested layout routing and parallel route segments
- Platform-native routing primitives (`Navigation API`, `URLPattern` matching)
- Type-safe URL search-parameter schemas, history state, and unsaved-route-leave guards
- Route-level code and loader prefetching (hover, viewport, intent)

## Module Composition

- Route-based and interaction-triggered code splitting (dynamic `import()`)
- ES module static analysis, side-effect flags, and dead-code tree shaking
- Native browser Import Maps (`<script type="importmap">`) for runtime module resolution
- Target-environment layering (inside each feature, code is sorted by where it runs: everywhere, browser, or Node; each layer may use only itself and the one that runs everywhere)
- Server/edge-side fragment composition (Edge-Side Includes, streaming micro-frontend assembly)
- Micro-frontend composition (build packages, runtime federation, Web Components, iframes)
- Cross-micro-frontend contract seams (shell routing, custom events, tokens)
- Client bundle dependency deduplication and shared-runtime singletons
