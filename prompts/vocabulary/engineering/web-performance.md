# Web Performance

## Core Web Vitals

- Core Web Vitals at p75 field evaluation (LCP, INP, CLS)
- LCP sub-parts (TTFB, resource load delay, resource load duration, element render delay)
- INP breakdown (input delay, processing duration, presentation delay)
- CLS session-window scoring (impact fraction × distance fraction)
- First Contentful Paint / FCP and Navigation Timing milestones
- Speed Index synthetic visual progress vs. field paint milestones
- Soft-navigation SPA attribution vs. hard-navigation document timings (soft-navigation metrics are still experimental)
- TBT lab proxy vs. INP field responsiveness (superseding legacy FID/TTI)

## Main-Thread Responsiveness

- Long Tasks and Total Blocking Time lab proxy (>50 ms blocking, TBT)
- Long Animation Frames / LoAF script and forced-reflow attribution
- Main-thread yielding (`scheduler.yield()`, `scheduler.postTask()`)
- Task chunking and input-event handler deferral for immediate visual paint
- Hydration TBT/INP cost and progressive interactivity scheduling
- Microtask queue starvation delaying paint and user-input dispatch
- INP processing-duration budget (avoiding forced reflow inside interaction callbacks)
- INP presentation-delay budget (bounding post-callback style, layout, and paint work)
- DOM node budgets, deep selector recalc latency, and list virtualization
- Third-party script facades, worker offloading, and idle-time deferral

## Resource Discovery

- Critical request chains, dependency waterfalls, and preload-scanner timing
- Render-blocking CSS and explicit `blocking="render"` control (`media`-scoped splits, critical inline CSS)
- Parser-blocking scripts vs. `defer`, `async`, and ES module loading
- Preload links vs. resource hints (`preload`, `modulepreload` vs. `preconnect`, `dns-prefetch`)
- Fetch Priority API (`fetchpriority="high"` LCP hero vs. `"low"` non-critical images, async scripts, `fetch()`)
- Cross-origin preconnect warm-up cost vs. socket-pool contention
- HTTP `103 Early Hints` pre-response stylesheet and hero warm-up
- Speculation Rules API document `prefetch` and full `prerender` with `No-Vary-Search` query matching
- Speculation eagerness tiers (`conservative`, `moderate`, `eager`, `immediate`)
- RFC 9218 Extensible HTTP Prioritization and HTTP/2 connection coalescing (`Priority` urgency `u=0..7`, incremental `i`)
- Wire compression and Compression Dictionary Transport (Brotli, Zstandard, RFC 9842 `Use-As-Dictionary` shared-dictionary deltas)

## Asset Delivery

- WOFF2 and font-loading descriptors (`font-display: swap` / `optional`)
- Unicode-range font subsetting reducing initial webfont transfer bytes
- Variable font axis consolidation vs. multi-weight static file requests
- Fallback metric overrides reducing font-swap layout shift (`size-adjust`, `ascent-override`)
- Responsive images (`srcset`, `sizes`, `sizes="auto"` with `loading="lazy"`, `<picture>`, AVIF/WebP negotiation)
- Image derivative (a version of a picture with another size, cut, or format, made from the original and still tied to it; often made when it is first asked for)
- Explicit media `width`/`height` aspect-ratio reservation preventing shifts
- Eager LCP hero vs. lazy below-fold media loading (`loading="eager"`, `fetchpriority="high"`, default `decoding` vs. `loading="lazy"`, `decoding="async"`)
- MP4/WebM video replacement for heavy animated raster assets and LCP `<video poster>` preloading
- Off-screen containment layout-shift budgeting (`contain-intrinsic-size` preventing scrollbar-jump CLS)
- Adaptive loading hints (`Save-Data` header, `navigator.deviceMemory`, `hardwareConcurrency` tiering)

## Performance Telemetry

- JavaScript transfer, parse, compile, and hydration execution budgets (avoiding barrel-file parse bloat)
- CI performance budgets gating transfer size and synthetic trace metrics
- `PerformanceObserver` across Navigation, Resource, Paint, Event, and Element Timing APIs (`buffered: true`)
- Custom `Element Timing` and `User Timing` milestones (`elementtiming`, `performance.mark`, `performance.measure`)
- Lab synthetic audits vs. field RUM and aggregated real-user telemetry
- Lifecycle-safe RUM beaconing (flushing telemetry cleanly on page hide and background transitions)
- Device-tier, network-class, and geography cohort field stratification
- `Timing-Allow-Origin` / TAO unlocking cross-origin Resource Timing breakdown
- `Server-Timing` headers exposing backend and CDN cache breakdown to RUM
