# Messaging

## Broker Channel Topologies

- Point-to-point message queues
- Publish-subscribe topics (pub-sub)
- Append-only partitioned logs
- Consumer groups
- Partition offsets and commit semantics
- Competing consumers
- Durable subscribers
- Priority queues
- Delay / scheduled queues
- Request-reply (correlation ID, reply-to channel)

## Delivery Guarantees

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

## Transactional Messaging

- Dual-write problem
- Transactional outbox
- Transactional inbox
- Log-tailing relay vs. polling publisher
- Change-data-capture event relay

## Distributed Sagas

- Sagas and workflow orchestration
- Choreography vs. orchestration
- Process manager
- Compensating transactions
- Pivot transaction
- Retryable vs. compensatable steps
- Semantic locks

## Message Routing

- Content-based router
- Message filter
- Dynamic router
- Recipient list
- Splitter
- Aggregator
- Resequencer
- Scatter-gather
- Routing slip
- Wire tap

## Message Transformation

- Claim-check pattern
- Envelope wrapper
- Message translator and normalizer
- Event notification vs. Event-Carried State Transfer / ECST
- Domain events vs. integration events
- Schema registry and contract evolution

## Dead-Letter Recovery

- Dead-letter queue / DLQ and dead-letter channel
- Poison-pill isolation
- Parking-lot queue
- Non-blocking retry topics

## Consumer Flow Control

- Backpressure
- Consumer lag monitoring
- Prefetch and in-flight limits
- Message expiration / TTL
