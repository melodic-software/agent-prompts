Verify every design and implementation against these concrete boundary checks:

- **Capability seams:** Isolate volatile external I/O, vendor APIs, and transport behind narrow interfaces so callers depend on contracts rather than concrete implementations.
- **Single source of truth:** Reference authoritative upstream definitions instead of copying or hand-syncing duplicates, and keep policy limits out of magic literals.
- **Earned abstraction:** Keep code direct until a second concrete consumer or changing boundary justifies an abstraction; prefer composition and event-driven hooks over polling or deep inheritance.
