# Web Performance

## Core Web Vitals and Latency Decomposition

- Core Web Vitals (LCP, INP, CLS) at p75 field evaluation
- LCP sub-parts (TTFB, resource load delay, load duration, render delay)
- INP breakdown (input delay, processing duration, presentation delay)
- CLS session-window scoring (impact fraction × distance fraction)
- First Contentful Paint (FCP) and Navigation Timing milestones
- Visual completeness and Speed Index vs. interaction readiness
- Soft-navigation SPA attribution vs. hard-navigation document timings
- Time to Interactive (TTI) vs. INP full-lifecycle responsiveness

## Main-Thread Responsiveness and Frame Pacing

- Long Tasks (>50 ms blocking) and Total Blocking Time (TBT) lab proxy
- Long Animation Frames (LoAF) script and forced-reflow attribution
- Main-thread yielding (`scheduler.yield()`, `scheduler.postTask()`)
- Task chunking and input-event handler deferral for immediate visual paint
- Hydration main-thread blocking and progressive interactivity scheduling
- Microtask queue starvation delaying paint and user-input dispatch
- Batched DOM style/layout reads and writes preventing frame-drop spikes
- DOM node budgets, deep selector recalc latency, and list virtualization
- Third-party script facades, worker offloading, and idle-time deferral

## Network Discovery, Resource Hints, and Speculation

- Critical request chains, dependency waterfalls, and preload-scanner timing
- Render-blocking CSS (`media`-scoped splits, critical inline CSS)
- Parser-blocking scripts vs. `defer`, `async`, and ES module loading
- Resource hints (`preload`, `modulepreload`, `preconnect`, `dns-prefetch`)
- Fetch Priority hints (`fetchpriority="high"` hero vs. `"low"` prefetch)
- Priority hints for async scripts, iframes, and background fetch calls
- Cross-origin preconnect warm-up cost vs. socket-pool contention
- HTTP `103 Early Hints` pre-response stylesheet and hero warm-up
- Speculation Rules API document `prefetch` and full `prerender`
- Speculation eagerness tiers (`conservative`, `moderate`, `eager`, `immediate`)
- HTTP/2 and HTTP/3 stream prioritization and compression (Brotli, Zstandard)
- Connection reuse, TLS resumption, and CDN edge-cache hit ratios

## Fonts, Media, Budgets, and Telemetry

- Font-loading descriptors (`font-display: swap` / `optional`) and WOFF2
- Unicode-range font subsetting reducing initial webfont transfer bytes
- Variable font axis consolidation vs. multi-weight static file requests
- Fallback metric overrides (`size-adjust`, `ascent-override`) reducing font-swap layout shift
- Responsive images (`srcset`, `sizes`, `<picture>`, AVIF/WebP negotiation)
- Explicit media `width`/`height` aspect-ratio reservation preventing shifts
- Eager LCP hero (`loading="eager"`, `decoding="sync"`) vs. lazy below-fold
- JavaScript transfer, parse, compile, and hydration execution budgets
- Barrel-file re-export bloat and pure-annotation tree-shaking hygiene
- CI performance budgets gating transfer size and synthetic trace metrics
- Lab synthetic audits vs. field RUM and aggregated real-user telemetry
- Device-tier, network-class, and geography cohort field stratification
- `Server-Timing` headers exposing backend and CDN cache breakdown to RUM
