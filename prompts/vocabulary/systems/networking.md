# Networking

## Transport and Application Protocols

- OSI vs. TCP/IP layering
- IPv4 / IPv6 dual-stack networking and Happy Eyeballs racing
- TCP handshake, slow start, and `TIME_WAIT` exhaustion
- UDP and datagram framing
- QUIC (0-RTT / 1-RTT, connection migration, stream multiplexing)
- TLS 1.3 handshake, ALPN, SNI, and session resumption
- HTTP/1.1 (keep-alive, pipelining head-of-line blocking)
- HTTP/2 (binary framing, multiplexing, HPACK, TCP HOL blocking)
- HTTP/3 (QPACK header compression and 0-RTT replay hazard)
- WebSockets and Server-Sent Events (SSE)
- Binary RPC framing and bidirectional streaming
- MTU, MSS, and path MTU discovery
- Nagle's algorithm and delayed ACK interaction

## Addressing, Resolution, and Routing

- Recursive vs. authoritative DNS resolution, TTLs, and negative caching
- DNSSEC, DNS-over-HTTPS (DoH), and DNS-over-TLS (DoT)
- Split-horizon DNS
- Anycast vs. unicast vs. multicast
- BGP routing and convergence
- NAT and carrier-grade NAT (CGNAT)
- CIDR and subnetting
- Private peering vs. public internet egress
- Service discovery (DNS-based vs. registry-based)

## Proxies, Load Balancing, and Gateways

- L4 (transport) vs. L7 (application) load balancing
- Reverse proxy vs. forward proxy
- API gateway
- Service mesh data plane vs. control plane
- Load-balancing algorithms (round-robin, weighted, least-connections)
- Adaptive balancing (peak-EWMA, Power-of-Two-Choices, consistent hash)
- TLS termination vs. passthrough vs. re-encryption
- PROXY protocol header spoofing hygiene
- Connection pooling and keep-alive reuse
- Active health checks vs. passive outlier detection

## Congestion, Flow Control, and Resilience

- Congestion control (CUBIC, BBR, ECN, and L4S)
- End-to-end flow control (receive windows)
- Rate limiting (token bucket, leaky bucket, fixed/sliding window)
- Distributed quota enforcement
- Bounded timeouts (connect, read, write, overall deadline)
- Exponential backoff with full / decorrelated jitter
- Retry budgets and retry-storm prevention
- Idempotent retry safety and hedged requests
- Delta encoding and wire compression

## Socket and Edge Mechanics

- Non-blocking sockets and event-readiness I/O multiplexing
- Listen backlog and SYN flood queuing
- Ephemeral port exhaustion
- Socket buffer sizing and bandwidth-delay product (BDP)
- Keepalive probes and half-open connection detection
- Graceful TCP close (`FIN` vs. `RST`)
