# Browser Internals

## Critical Rendering Path

- Critical Rendering Path (DOM, CSSOM, render tree, layout, paint, composite)
- Style invalidation scoping and right-to-left selector matching cost
- Layout reflow subtree propagation vs. paint vs. composite-only updates
- Forced synchronous layout (layout thrashing from interleaved reads/writes)
- Main thread vs. compositor thread decoupling and frame-commit sync
- Compositor layer promotion and VRAM budgets (`will-change`, 3D transforms)
- CSS containment (`contain: layout paint style` with `size` or `inline-size`, `content`/`strict` shorthands)
- `content-visibility: auto` paired with `contain-intrinsic-size` for skipped off-screen layout and paint
- Stacking-context isolation, compositor property/scroll trees, and non-fast scrollable regions
- Scroll-driven and view-progress compositor timelines (`scroll()`, `view()`)

## Runtime Scheduling

- WHATWG HTML event loop (task sources, task queues, microtask checkpoint, update the rendering)
- Origin-keyed agent clusters separating same-site event loops (`Origin-Agent-Cluster`)
- Task prioritization across user input, timers, network, and rendering
- `requestAnimationFrame` pre-paint callbacks and frame-aligned batching
- `requestIdleCallback` deadline-bounded background scheduling (non-Baseline; fallback-gated)
- Passive event listeners for non-blocking touch and wheel scrolling
- Transient vs. sticky user activation and activation consumption (`navigator.userActivation`)
- Pointer Lock API (`requestPointerLock`, `unadjustedMovement` raw deltas, Escape/focus release)
- Observer execution phases (`MutationObserver` microtask, `ResizeObserver` pre-paint render step, `IntersectionObserver` deferred render-computed task)
- `AbortController` / `AbortSignal` listener lifecycle teardown preventing retained closures

## DOM Encapsulation

- Shadow DOM encapsulation (open/closed roots and `<slot>` projection)
- Declarative Shadow DOM parser-time encapsulation (`<template shadowrootmode>`)
- Constructable Stylesheets shared across shadow roots (`adoptedStyleSheets`)
- Composed event retargeting across shadow boundaries
- Custom Elements lifecycle callbacks and form-associated internals
- Top-layer promotion escaping `z-index` stacking and ancestor `overflow` clipping (`<dialog>` opened as a modal, Popover API)
- Inert subtrees blocking hit-testing, focus, and accessibility (`inert` attribute)

## Worker Threads

- Dedicated Web Workers, Shared Workers, and Service Worker fetch lifecycles
- Worklets as lightweight off-main-thread pipeline hooks (`AudioWorklet`, `PaintWorklet`)
- Structured clone vs. zero-copy `Transferable` (`ArrayBuffer`, `MessagePort`)
- `OffscreenCanvas` worker-thread rendering and frame presentation
- Web Locks API cross-tab and worker coordination (`navigator.locks`, bfcache blocker when held)

## Page Lifecycle

- Page Lifecycle states (active, passive, hidden, frozen, terminated, discarded)
- `pagehide` and `visibilitychange` persistence over deprecated `unload`
- Reliable unload persistence (`navigator.sendBeacon`, `fetch` `keepalive`, `fetchLater`)
- Back-Forward Cache eligibility, disqualifiers, and restoration (`bfcache`)
- `NotRestoredReasons` API bfcache blocker diagnostics (`notRestoredReasons`)

## Process Isolation

- Site isolation and Spectre side-channel boundaries (site-locked renderer processes)
- Cross-Origin Isolation unlocking `SharedArrayBuffer` and high-resolution timers (`COOP: same-origin` plus `COEP: require-corp` or `credentialless`; `crossOriginIsolated`)
- `Atomics.wait`, `Atomics.waitAsync`, and `Atomics.notify` shared-memory worker synchronization

## Storage Tiers

- Browser storage tiers (`localStorage`, `IndexedDB`, Cache API, OPFS)
- Origin storage quotas, persistent storage grants, and LRU origin eviction
- Origin Private File System / OPFS synchronous worker access handles
- Third-party storage partitioning (top-level site and origin keying across storage tiers)

## Script Execution

- JavaScript engine object shapes and transition stability (hidden classes)
- Monomorphic vs. polymorphic vs. megamorphic inline-cache access sites
- Dense packed vs. holey array storage transitions and element-kind deoptimization
- WebAssembly linear memory, streaming instantiation, and host marshaling
- WebAssembly 3.0 capabilities (WasmGC managed types, Memory64, multiple memories, tail calls, exception handling)
- JS Promise Integration / JSPI for async host-import suspension
- Detached DOM subtree retention and `WeakRef` / `FinalizationRegistry` hooks
