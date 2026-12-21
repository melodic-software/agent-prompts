# Caching

## Topologies and Write Policies

- Cache-aside (lazy loading)
- Read-through
- Write-through
- Write-behind (write-back)
- Refresh-ahead
- Multi-tier caching (in-process L1 vs. distributed L2)
- Near-cache
- Coherent vs. incoherent client caching

## Eviction and Admission Policies

- Least Recently Used (LRU)
- Least Frequently Used (LFU)
- TinyLFU / W-TinyLFU
- Adaptive Replacement Cache (ARC)
- First-In, First-Out (FIFO)
- S3-FIFO
- CLOCK / Second-Chance
- Size-bounded vs. entry-count-bounded eviction
- Scan resistance
- Hot-entry pinning

## Expiration and Invalidation

- Cache invalidation
- Time-To-Live (TTL) and TTL jitter
- Sliding vs. absolute expiration
- Explicit invalidation
- Event-driven / CDC-driven invalidation
- Versioned / generational cache keys
- Content-addressed caching
- Content-hashed (fingerprinted) asset cache-busting
- Revalidated entry-point vs. immutable hashed-asset split
- Schema-versioned cache serialization keys
- Service-worker and client cache eviction on activation
- Lease-based invalidation
- Write-invalidate vs. write-update

## Failure Modes and Stampede Defense

- Cache stampede / thundering herd
- Request coalescing
- Probabilistic early recomputation (XFetch)
- Soft vs. hard TTL
- Negative caching (caching misses)
- Cache penetration (Bloom filter guard)
- Cache avalanche
- Hot-key replication / local shadowing
- Cold-cache warmup / preheating
- Stale-on-error fallback

## HTTP and Edge Caching Semantics

- `Cache-Control` (`public`, `private`, `no-cache`, `no-store`, `immutable`)
- Freshness lifetimes (`max-age`, `s-maxage`)
- `ETag` (strong vs. weak) and conditional requests (`If-None-Match`)
- `If-Modified-Since` revalidation
- `Vary` header normalization
- `stale-while-revalidate` and `stale-if-error`
- Surrogate keys / tag-based purging
- Origin shielding
- Cache key normalization
- Cache poisoning prevention
