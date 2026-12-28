# Local-First Sync

## Local-First Foundations

- Local-first architecture
- Local replica as primary copy (servers act as peers or relays)
- Long-horizon data ownership (data stays readable and editable after the service ends)
- Offline-first synchronization
- Sync engines

## Convergent Data Types

- Conflict resolution
- Last-write-wins / LWW hazards
- Three-way / semantic merge
- State-based CRDTs / CvRDT
- Operation-based CRDTs / CmRDT
- Delta-state CRDTs
- Operational Transformation / OT
- Intention preservation (merged results keep what each author meant)
- Sequence interleaving anomalies (concurrent insertions shuffled into each other)
- Concurrent tree-move cycle prevention

## Causal Propagation

- Causal delivery for intermittently connected clients
- State-vector handshake for missing-operation exchange
- Delta-interval anti-entropy with acknowledgment tracking
- Causal-stability watermarks (updates known to have reached every replica)
- Tombstone garbage collection gated on causal stability
- Long-absent replica eviction forcing full resynchronization

## Optimistic Reconciliation

- Optimistic local mutations
- Server-authoritative mutation rebasing (pending changes replayed over confirmed state)
- Application invariant checks that convergence alone cannot guarantee
- Version-skewed client compatibility

## Partial Replication

- Shape-scoped partial subgraph sync
- Referential closure of synced subgraphs
- Permission revocation purging replicated data

## Encrypted Synchronization

- Ciphertext-only sync relays
- Group key rotation on member removal
- Client-side compaction of encrypted history
