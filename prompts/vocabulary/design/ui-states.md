# UI States

## State Modeling

- Finite state machine / statechart modeling (hierarchical and parallel states; zero impossible boolean combinations)
- Compound / orthogonal state composition (selected + hover + focus-visible, invalid + focused)

## Interactive Control States

- Default / resting
- Hover
- Focus
- Focus-visible state (`:focus-visible` modality-aware indicator)
- Focus-within container state (`:focus-within`)
- Active / activating (`:active`)
- Toggled / pressed state (`aria-pressed`, distinct from transient `:active`)
- Selected, checked, and current (active route/item)
- Indeterminate / mixed (partial multi-selection)
- Expanded / collapsed state (`aria-expanded`, `:open`)
- Open / modal / top-layer overlay state (`:popover-open`, `:modal`)
- Inert / background-blocked state (`inert` attribute, `[inert]` selector)
- Target / fragment-highlighted state (`:target`)
- Visited
- Unread / new (a dot, a count, or bold text until the item has been seen)
- Media playback state (playing, paused, seeking, buffering, stalled, muted)
- Dragging / valid vs. invalid drop-target state
- Pristine / untouched vs. touched / blurred field state
- Pre-interaction vs. user-invalid / user-valid state (`:user-invalid`, `:user-valid`, `aria-invalid`)
- Placeholder-shown vs. autofilled state (`:placeholder-shown`, `:autofill`)
- Custom element internal state (`ElementInternals.states`, `:state()`)

## Availability States

- Enabled
- Disabled vs. focusable disabled (`aria-disabled` with discoverable rationale)
- Disabled vs. hidden (can still become usable, so it stays in view vs. this person may not use it at all, so it is left out)
- Read-only
- Permission-gated (explaining access path)
- Locked, archived, and deprecated

## Async Lifecycle States

- Idle
- Initial loading vs. background refresh
- Region-scoped busy state (`aria-busy`)
- In-flight submitting / double-submit locked control state
- Streaming / incremental-generation state (progressive partial content with stop control)
- Optimistic pending with deterministic rollback
- Pending-deletion grace state (undo window before irreversible commit)
- Unsaved / dirty
- Actively saving
- Concurrent-edit and live-presence state (collaborative cursors, lock indicators, merge cues)
- Conflict / stale-write diverged
- Retrying / backoff
- Cancelled and confirmed
- Stale / revalidating (opacity-hold background refresh without skeleton flash)

## Data Boundary States

- Ideal / populated state
- Sparse / partial-data state (incomplete or lightly populated view)
- Empty / zero-data (first-time, zero search results, cleared, no access)
- Single-item state
- High-density / maximum-load state
- Truncated / long-content overflow state (with full-value reveal)
- Not-found / deleted-resource state (404 / tombstone)
- Missing media and avatar initial fallbacks

## Fault Recovery States

- Field and group validation error state (`aria-invalid`, summary anchor cues)
- Warning vs. error (something is wrong but work can go on vs. it failed or is blocked)
- Partial batch failure
- Degraded / fallback mode
- Rate-limited / throttled
- Offline / disconnected, queued, and reconnecting
- Session-expired (with state preservation)
