# Software Qualities

## Runtime Qualities

- Functional suitability (completeness, correctness, appropriateness)
- Availability and reliability
- Fault tolerance and resilience
- Recoverability and disaster recovery
- Stability and durability
- Data integrity
- Performance efficiency (latency, throughput, capacity, resource efficiency)
- Scalability and elasticity
- Security, confidentiality, and privacy
- Safety (ISO/IEC 25010:2023 — fail-safe, hazard warning, constraint)

## Operational Qualities

- Operability and serviceability
- Observability and transparency
- Auditability and traceability
- Debuggability and supportability
- Cost efficiency

## Design Qualities

- Modularity and reusability
- Flexibility (ISO/IEC 25010:2023 — adaptability, scalability, replaceability)
- Readability, understandability, and analyzability
- Simplicity
- Testability and verifiability
- Portability and interoperability
- Compatibility, integrability, and coexistence

## Evolution Qualities

- Maintainability and modifiability
- Malleability and evolvability
- Extensibility and composability
- Configurability and customizability (each setting needs a named user, a default, and a test; refuse one added only because nobody could decide)
- Deployability, installability, and replaceability
- Migration, rollback, and retirement readiness
- Lifecycle governance and compliance

## Human Experience Qualities

- Interaction capability (ISO/IEC 25010:2023 — learnability, operability)
- Accessibility and inclusivity
- Ergonomics and aesthetics
- Internationalizability and localizability

## Quality Models

- ISO/IEC 25010:2023 product quality model (nine characteristics)
- ISO/IEC 25019:2023 Quality-in-Use (beneficialness, freedom from risk, acceptability)
- ATAM quality-attribute scenarios (stimulus, environment, response, measure)
- Quality-attribute tradeoffs and utility trees

## Engineering Principles

- Single Responsibility Principle / SRP
- Open-Closed Principle / OCP
- Liskov Substitution Principle / LSP
- Interface Segregation Principle / ISP
- Dependency Inversion Principle / DIP
- Separation of Concerns / SoC
- High cohesion and low coupling
- Change locality
- Composition over inheritance (build an object from small parts with one job each, not a deep class tree; the price is wiring and indirection)
- Combinatorial explosion (each new option multiplies the combinations to build, test, and maintain; cap the options, retire old ones, and test chosen mixes)
- Soft coding (logic that belongs in code is moved into settings or a database, where changing it is no easier and faults are harder to find)
- Inner-platform effect (a system so customizable that it becomes a poor copy of the platform it runs on, and only programmers can change it after all)
- Fail-fast principle
- Robustness principle
- Tolerance stack-up (small allowed errors add up along a chain, so parts that each pass can form a whole that fails; set a limit for the whole and measure it)
- Gall's Law
- Brooks's Law
- Hyrum's Law (implicit observable-behavior contracts)
- Law of Leaky Abstractions (non-trivial abstractions inevitably expose underlying implementation constraints under edge or load conditions)
