# Platform Engineering

## Platform Product Model

- Internal Developer Platform / IDP
- Platform as a product (internal teams are its customers, and their needs set the roadmap)
- Thinnest viable platform (the smallest set of documents, services, and tools that speeds teams up)
- Platform team vs. enabling team (runs shared services vs. coaches other teams until they can work alone)
- Team interaction modes (collaboration, facilitating, X-as-a-Service)
- Voluntary adoption over mandated migration

## Paved Roads

- Golden Path (paved road)
- Golden scaffolding templates
- Template upgrade propagation (later improvements reach services already created from the template)
- Supported escape hatches (documented ways off the path that keep security and audit guarantees)
- Off-path support boundary (what a team must run itself once it leaves the path)

## Service Catalog

- Self-service developer portals
- Portal vs. platform (the interface that shows capabilities vs. the systems that provide them)
- Service ownership, lifecycle, and dependency metadata
- Production-standard scorecards (automated checks that show each team where its service falls short)

## Self-Service Provisioning

- Self-service fulfillment over ticket queues
- Preview environments per change (created on request and removed automatically)
- Intent-based resource requests (a team states what it needs, and the platform chooses the implementation)
- Day-two self-service (resize, upgrade, rotate, and retire, not only create)

## Platform Interfaces

- Platform APIs as the shared contract behind portal, command line, and pipelines
- Composable capabilities over all-or-nothing adoption
- Platform service objectives and published support terms
- Platform-consumer responsibility boundary (which failures each side detects, answers, and repairs)

## Standards Distribution

- Multi-repository policy distribution
- Synced copies vs. versioned references (files pushed into each repository vs. a pinned shared version)
- Staged policy enforcement (observe, warn, then block)
- Recorded local exceptions with owner and expiry
- Cross-repository conformance reporting

## Platform Metrics

- Adoption and retention per capability
- Request-to-ready time (from asking for a capability to using it)
- Time to first production deployment
- Platform cognitive-load surveys (whether the platform removes work or adds concepts to learn)
- Off-path rate as product feedback
