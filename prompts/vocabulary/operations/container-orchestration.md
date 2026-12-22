# Container Orchestration

## Container Images and Runtime Hardening

- OCI immutable image layers, content-addressable digests, and overlays
- Multi-stage builds stripping compilers and build tools from runtime images
- Distroless and scratch minimal attack-surface base images
- Lazy image-layer streaming (on-demand chunk pulls cutting cold starts)
- Ephemeral debug containers attaching to minimal namespaces on demand
- Non-root UID execution, read-only root filesystems, and scratch mounts
- Image signature verification, digest pinning, and admission provenance
- CPU and memory resource requests (scheduling) vs. limits (enforcement)
- Workload QoS eviction classes (guaranteed, burstable, best-effort)
- Memory OOM-kill recovery vs. CPU bandwidth quota throttling tail spikes

## Control Plane, Scheduling, and Placement

- Declarative level-triggered control-plane reconciliation loops
- Watch caches, informers, and periodic resync convergence
- Optimistic concurrency resource versioning preventing lost updates
- Multi-stage bin-packing schedulers (feasible filtering, scoring, binding)
- Workload affinity and anti-affinity placement rules
- Node taints and workload tolerations isolating specialized hardware pools
- Topology spread constraints balancing replicas across failure domains
- Priority classes and preemptive eviction for critical workloads
- Voluntary disruption budgets guaranteeing minimum available replicas
- Cluster node autoscaling triggered by pending unschedulable workloads
- Descheduling and bin-packing defragmentation rebalancing fragmented nodes

## Lifecycle, Probes, and Autoscaling

- Startup, readiness, and liveness probes (liveness free of external deps)
- Init containers completing ordered pre-flight setup before main startup
- Exponential restart-backoff damping preventing tight crash-loop thrashing
- Readiness-gate traffic detachment before graceful `SIGTERM` delivery
- Pre-stop lifecycle hooks absorbing endpoint-propagation lag during drain
- Termination grace periods bounding clean drain before forced `SIGKILL`
- Horizontal replica autoscaling on utilization and custom request metrics
- Vertical resource right-sizing without conflicting with horizontal scalers
- Event-driven scale-to-zero and queue-depth worker autoscaling
- Autoscaling stabilization windows, cooldown hysteresis, and damping

## Cluster Networking, Stateful Storage, and Multi-Tenancy

- Container Network Interface (CNI) overlay vs. routable underlay IPAM
- Kernel-bypass `eBPF` datapath routing replacing linear packet rule chains
- Sidecar-proxy vs. node-level ambient service mesh for transparent mTLS
- Short-lived workload identity certificates (automated X.509 mTLS rotation)
- Layer-7 gateway traffic splitting and default-deny network policies
- Validating and mutating admission control webhooks enforcing policy
- Soft multi-tenancy (namespace quotas, limit ranges, RBAC)
- Hard multi-tenancy (sandboxed microVM runtimes, dedicated clusters)
- Container Storage Interface (CSI) dynamic provisioning and volume claims
- Volume snapshot classes, online volume expansion, and graceful node drain
- Ordered stateful workload identities, peer discovery, and drain fencing
