# API Design

## Resource Modeling

- Resource-oriented design
- Hierarchical resource names and canonical URIs
- Prefixed self-describing opaque IDs
- Resource expansion (N+1 round-trip prevention)
- Field masks and sparse fieldsets
- Content negotiation and media-type versioning

## Operation Semantics

- Standard CRUD methods and custom actions
- JSON Merge Patch (RFC 7396)
- JSON Patch (RFC 6902)
- Explicit update masks
- Long-Running Operations / LROs
- Polling vs. callback completion
- Batch and bulk partial-failure semantics
- Safe vs. idempotent HTTP methods (RFC 9110)
- GraphQL query depth, complexity, and cost budgets
- gRPC deadlines, cancellation propagation, and streaming semantics
- BOLA and BOPLA boundary authorization guards

## Pagination Semantics

- Pagination by cursor (each response names the point where the next page starts)
- Opaque page tokens (`page_size` / `page_token`)
- Offset-pagination drift prevention

## Concurrency Control

- Optimistic concurrency (`ETag`, `If-Match`, `If-None-Match`)
- HTTP conditional caching (`Vary`, `304 Not Modified`)
- Precondition failures (`412 Precondition Failed`)
- Wire-level idempotency keys
- Idempotency replay caching and payload-mismatch rejection

## API Resilience

- Rate-limit transparency (`Retry-After`, quota headers)
- Token-bucket and sliding-window quota metadata
- Problem Details error envelopes (RFC 9457)
- Machine-readable error codes and violation paths
- Request correlation and trace propagation headers

## Webhook Event Delivery

- HMAC webhook signature verification
- Timestamp replay tolerance
- Webhook signing key rotation
- Thin notification vs. snapshot payloads
- Webhook retry visibility and exponential backoff
- Webhook dead-letter inspection
- Subscription endpoint ownership challenge
- Outbound destination allowlisting against request forgery
- Failing-endpoint suspension with replay on re-enable
- Long polling (the server holds a request open until there is news or a timeout; the client then asks again)
- Server-Sent Events cursor resumption (SSE, `Last-Event-ID`)

## Contract Lifecycle

- Schema-first contracts (OpenAPI, Protocol Buffers, JSON Schema)
- Automated breaking-change schema diffing
- Contract compatibility linting
- Date-pinned account API versions
- Major-version path and header strategies
- Additive-only backward compatibility
- Tolerant-reader resilience
- `Deprecation` header (RFC 9745)
- `Sunset` header (RFC 8594)
- Successor-version link relations (`rel="successor-version"`)
