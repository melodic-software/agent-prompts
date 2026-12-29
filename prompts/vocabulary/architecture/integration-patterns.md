# Integration Patterns

## Interaction Contracts

- Synchronous vs. asynchronous integration contracts (whether caller success requires the callee to be available now)
- Temporal coupling budgets across integration hops
- Acceptance acknowledgment vs. outcome confirmation
- Integration styles (file transfer, shared database, remote invocation, messaging)
- Watch folder / hot folder (a program handles each file put into a folder, so tools need no direct link; move files in only when complete, or half a file gets read)
- Canonical data model vs. pairwise translation (central schema governance traded for fewer mappings)
- Anti-corruption translator placement (which side of the boundary owns the foreign-model mapping)

## Message Routing

- Content-based router
- Message filter
- Dynamic router
- Recipient list
- Splitter
- Aggregator
- Aggregation completion conditions (correlation key, completeness test, timeout, partial-result policy)
- Resequencer
- Composed message processor
- Scatter-gather
- Routing slip
- Wire tap

## Message Transformation

- Envelope wrapper
- In-band vs. out-of-band signaling (control data travels inside the content, which can imitate or damage it, vs. on a channel of its own, such as a mask layer)
- Message translator and normalizer
- Content enricher
- Content filter (strips fields from a message rather than dropping the whole message)
- Claim-check pattern

## State Transfer Boundaries

- Domain events vs. integration events
- Event notification vs. Event-Carried State Transfer / ECST
- Bulk batch transfer vs. continuous event propagation (freshness, volume, and replay cost set the boundary)
- Snapshot-then-delta consumer bootstrap handoff
- Batch manifests with control totals for handoff reconciliation
- Schema registry and contract evolution

## Webhook Consumption

- Raw-payload signature verification before parsing
- Asymmetric webhook signing (receivers verify without being able to forge)
- Durable enqueue before acknowledgment
- Out-of-order redelivery tolerance (compare resource versions, not arrival order)
- Reconciliation polling as a missed-delivery backstop
