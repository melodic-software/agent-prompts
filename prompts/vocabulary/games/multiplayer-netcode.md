# Multiplayer Netcode

## Network Authority

- Authoritative server
- Network authority vs. object ownership (who decides an object's true state vs. which player controls it; in some setups they are one, so check the engine)
- Listen server vs. dedicated server
- Peer-to-peer / P2P lockstep
- State synchronization vs. input synchronization
- Tick rate / send rate
- Clock synchronization
- Ping / round-trip time / RTT estimation
- One-way vs. round-trip command latency
- Host migration
- Session / lobby authority
- Game session vs. player session vs. play session (joinable running match vs. one player's reserved slot vs. one sitting; tabletop uses "game session" for the sitting)
- Join-in-progress lobby backfill

## Latency Mitigation

- Client-side prediction
- Server reconciliation
- Input sequence numbering
- Network rubber-banding (a fault to reduce: the player snaps back when the server corrects a wrong prediction; not the catch-up help of the same name)
- Error smoothing / visual convergence
- Entity interpolation
- Interpolation delay buffer
- Extrapolation / dead reckoning
- Lag compensation / server-side rewind
- Favor the shooter
- Hitbox history ring buffer
- Rollback netcode vs. delay-based netcode
- Deterministic simulation snapshots / input delay frames

## State Replication

- Remote procedure call / RPC vs. replicated state (a function called once on another machine, missed by whoever joins later, vs. a value kept in step, which late joiners also get)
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
- NAT traversal and relay fallback (STUN, TURN, ICE)
- Relay vs. dedicated server (only passes packets on vs. runs the game and its rules; with a relay, the players' own machines still do that)
- Spectator and replay broadcast streaming
- Bandwidth budget

## Network Integrity

- Cheat resistance / server-side validation
- Movement and rate sanity checks
- Fog-of-war / anti-wallhack relevancy filtering
- Deterministic replay verification
- Lockstep desync state-hash checksums (each computer adds up its game state; a difference shows that they no longer play the same match)
- Telemetry anomaly detection
- Server-enforced cooldown and economy authority
