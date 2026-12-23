# Browser Internals

## Critical Rendering Path and Compositing

- Critical Rendering Path (DOM, CSSOM, render tree, layout, paint, composite)
- Style invalidation scoping and right-to-left selector matching cost
- Layout (reflow) subtree propagation vs. paint vs. composite-only updates
- Forced synchronous layout (layout thrashing from interleaved reads/writes)
- Main thread vs. compositor thread decoupling and frame-commit sync
- Compositor layer promotion (`will-change`, 3D transforms) and VRAM budgets
- CSS containment (`contain: layout paint size style`)
- `content-visibility: auto` skipped off-screen layout and paint
- Stacking-context isolation, hit-testing trees, and scroll-region assignment
- View Transitions snapshot capture and pseudo-element morphing
- Scroll-driven and view-progress compositor timelines (`scroll()`, `view()`)

## Event Loop, Observers, and DOM Encapsulation

- WHATWG HTML event loop (task queues, microtask checkpoints, render steps)
- Task prioritization across user input, timers, network, and rendering
- `requestAnimationFrame` pre-paint callbacks and frame-aligned batching
- `requestIdleCallback` deadline-bounded background scheduling
- Passive event listeners for non-blocking touch and wheel scrolling
- Transient vs. sticky user activation (a click or key press moments ago, needed for fullscreen or pointer lock, vs. any earlier one, which lets a page play sound)
- Pointer lock (a page captures the mouse for endless movement; the browser always keeps a way out, usually Escape, and lost focus ends it)
- `IntersectionObserver`, `ResizeObserver`, and `MutationObserver` timing
- Shadow DOM encapsulation (open/closed roots and `<slot>` projection)
- Composed event retargeting across shadow boundaries
- Custom Elements lifecycle callbacks and form-associated internals
- Top-layer promotion (`<dialog>`, Popover API) bypassing `z-index` clipping

## Workers, Lifecycle, and Cross-Origin Isolation

- Dedicated Web Workers, Shared Workers, and Service Worker fetch lifecycles
- Structured clone vs. zero-copy `Transferable` (`ArrayBuffer`, `MessagePort`)
- `OffscreenCanvas` worker-thread rendering and frame presentation
- Page Lifecycle states (active, passive, hidden, frozen, discarded)
- `pagehide` and `visibilitychange` persistence over deprecated `unload`
- Back-Forward Cache (`bfcache`) eligibility, disqualifiers, and restoration
- Site isolation (site-locked renderer processes) and Spectre side-channel boundaries
- Cross-Origin Isolation (`COOP`/`COEP`/`CORP`) unlocking `SharedArrayBuffer`
- `Atomics.wait` / `Atomics.notify` shared-memory worker synchronization

## Storage Tiers, JS Engine, and WebAssembly Interop

- Browser storage tiers (`localStorage`, `IndexedDB`, Cache API, OPFS)
- Origin storage quotas, persistent storage grants, and LRU origin eviction
- Origin Private File System (OPFS) synchronous worker access handles
- JavaScript engine object shapes (hidden classes) and transition stability
- Monomorphic vs. polymorphic vs. megamorphic inline-cache access sites
- Packed unboxed integer vs. float vs. holey array element deoptimization
- WebAssembly linear memory, streaming instantiation, and host marshaling
- Detached DOM subtree retention and `WeakRef` / `FinalizationRegistry` hooks
