# UI States

## Interactive Control States

- Default / resting
- Hover
- Focus
- Keyboard-triggered focus ring
- Descendant-focused container state
- Active / pressed
- Selected, checked, and current (active route/item)
- Indeterminate / mixed (partial multi-selection)
- Visited
- Dragging / grabbed and drop-target

## Availability and Permission States

- Enabled
- Disabled (with rationale when non-obvious)
- Read-only
- Permission-gated (explaining access path)
- Locked, archived, and deprecated

## Async, Lifecycle, and Continuity States

- Idle
- Initial loading vs. background refresh
- Streaming / incremental-generation state (progressive partial content with stop control)
- Optimistic pending with deterministic rollback
- Pending-deletion undo state (grace-period soft delete before irreversible commit)
- Unsaved / dirty
- Actively saving
- Concurrent-edit and live-presence state (collaborative cursors, lock indicators, merge cues)
- Conflict / stale-write diverged
- Retrying / backoff
- Cancelled and confirmed
- Stale / revalidating (opacity-hold background refresh without skeleton flash)
- Stable item identity (no reshuffling under active updates)
- Scroll anchoring and scroll-position restoration
- State persistence and restoration across reloads
- URL as shareable view state
- Task resumption latency minimization

## Data and Boundary States

- Explicit state-machine modeling (eliminating impossible boolean combinations)
- Complete state coverage
- Ideal / populated state
- Empty / zero-data (first-time, zero search results, cleared, no access)
- Single-item state
- High-density / maximum-load state
- Partial / truncated / long-content overflow state (with full-value reveal)
- Missing media and avatar initial fallbacks

## Failure and Connectivity States

- Inline field validation error
- Form-level summary error
- Partial batch failure
- Degraded / fallback mode
- Rate-limited / throttled
- Offline / disconnected, local-first queue, and reconnecting
- Session-expired (with state preservation)
