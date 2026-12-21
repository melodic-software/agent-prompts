# Messaging

## Channel and Broker Topologies

- Point-to-point message queues
- Publish-subscribe (pub-sub) topics
- Append-only partitioned logs
- Consumer groups
- Partition offsets and commit semantics
- Competing consumers
- Durable subscribers
- Priority queues
- Delay / scheduled queues
- Request-reply (correlation ID, reply-to channel)

## Delivery, Ordering, and Idempotency

- At-most-once delivery
- At-least-once delivery
- Effectively-once vs. exactly-once delivery
- Idempotent receiver
- Deduplication windows
- Partition / ordering keys
- Causal vs. per-key FIFO ordering
- Message visibility timeout
- Consumer acknowledgment (ack / nack)
- Rebalancing and cooperative sticky assignment

## Transactional Reliability and Sagas

- Dual-write problem
- Transactional outbox
- Transactional inbox
- Log-tailing relay vs. polling publisher
- Change-data-capture event relay
- Sagas and workflow orchestration
- Choreography vs. orchestration
- Process manager
- Compensating transactions
- Pivot transaction
- Retryable vs. compensatable steps
- Semantic locks

## Routing and Transformation

- Content-based router
- Message filter
- Dynamic router
- Recipient list
- Splitter
- Aggregator
- Resequencer
- Scatter-gather
- Routing slip
- Claim-check pattern
- Envelope wrapper
- Message translator and normalizer
- Wire tap
- Event notification vs. Event-Carried State Transfer (ECST)
- Domain events vs. integration events

## Failure Handling and Flow Control

- Dead-letter queue (DLQ) / dead-letter channel
- Poison-pill isolation
- Parking-lot queue
- Non-blocking retry topics
- Backpressure
- Consumer lag monitoring
- Prefetch and in-flight limits
- Message expiration (TTL)
- Schema registry and contract evolution
