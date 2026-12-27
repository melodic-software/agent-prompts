# Multiplayer Netcode

## Authority and State Synchronization

- Authoritative server
- Listen server vs. dedicated server
- Peer-to-peer (P2P) lockstep
- State synchronization vs. input synchronization
- Tick rate / send rate
- Clock synchronization
- Ping / round-trip time (RTT) estimation
- One-way vs. round-trip command latency
- Host migration
- Session / lobby authority
- Game session vs. player session vs. play session (a running game that people can join, often one match, vs. one player's reserved place in it vs. one sitting, by one person or a group; tabletop players say "game session" for the sitting)
- Join-in-progress lobby backfill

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
- Unreliable-sequenced channels with stale-snapshot dropping
- Congestion pacing and adaptive send-rate throttling
- Encrypted UDP transport (DTLS / QUIC datagrams)
- Packet coalescing / fragmentation / MTU budgeting
- NAT traversal (STUN, TURN, ICE) and relay fallback
- Spectator and replay broadcast streaming
- Bandwidth budget

## Integrity and Anti-Cheat

- Cheat resistance / server-side validation
- Movement and rate sanity checks
- Fog-of-war / anti-wallhack relevancy filtering
- Deterministic replay verification
- Lockstep desync state-hash checksums (each computer adds up its game state; a difference shows that they no longer play the same match)
- Telemetry anomaly detection
- Server-enforced cooldown and economy authority
