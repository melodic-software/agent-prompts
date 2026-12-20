# Multiplayer Netcode

## Authority and State Synchronization

- Authoritative server
- Listen server vs. dedicated server
- Peer-to-peer (P2P) lockstep
- State synchronization vs. input synchronization
- Tick rate / send rate
- Clock synchronization
- Ping / round-trip time (RTT) estimation
- Input-to-photon latency
- Matchmaking / skill rating (Elo, Glicko)
- Host migration
- Session / lobby authority

## Latency Mitigation

- Client-side prediction
- Server reconciliation
- Input sequence numbering
- Network rubber-banding
- Error smoothing / visual convergence
- Entity interpolation
- Interpolation delay buffer
- Extrapolation / dead reckoning
- Lag compensation / server-side rewind
- Favor the shooter
- Hitbox history ring buffer
- Rollback netcode vs. delay-based netcode
- Deterministic simulation snapshots / input delay frames

## Replication, Bandwidth, and Transport

- Snapshot compression
- Delta encoding / baseline acknowledgment
- Bit packing
- Bounded float quantization
- Smallest-three quaternion compression
- Interest management / relevancy
- Spatial culling / network dormancy
- Priority accumulator / starvation prevention
- Packet loss concealment
- Unreliable vs. reliable-ordered / reliable-unordered UDP
- Packet coalescing / fragmentation / MTU budgeting
- Bandwidth budget

## Integrity and Anti-Cheat

- Cheat resistance / server-side validation
- Movement and rate sanity checks
- Fog-of-war / anti-wallhack relevancy filtering
- Deterministic replay verification
- Telemetry anomaly detection
- Server-enforced cooldown and economy authority
