# Security, Cryptography, and Trust Boundaries Vocabulary

Read when threat modeling, designing authentication or authorization, handling cryptography or secrets, isolating untrusted execution, auditing vulnerabilities, engineering privacy controls, or hardening software supply chains.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Security Posture and Threat Modeling](#security-posture-and-threat-modeling)
- [Identity, Authentication, and Authorization](#identity-authentication-and-authorization)
- [Applied Cryptography and Secret Management](#applied-cryptography-and-secret-management)
- [Application, API, and Systems Vulnerability Classes](#application-api-and-systems-vulnerability-classes)
- [Isolation, Privacy Engineering, and Supply Chain](#isolation-privacy-engineering-and-supply-chain)

## Security Posture and Threat Modeling

- **Foundational principles:** Principle of Least Privilege, Defense in Depth, Zero Trust Architecture (explicit verification, microsegmentation, continuous authorization), Fail-Closed (fail-safe) defaults vs. fail-open, Complete Mediation, Economy of Mechanism, Separation of Privilege, Blast-Radius Containment, Confused Deputy Problem, untrusted-data framing (separating control plane from data plane).
- **Threat modeling:** Explicit trust boundaries, attack surface minimization, data-flow diagrams (DFDs), STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege), PASTA, Attack Trees, abuse cases, risk prioritization by exploitability and reachability (EPSS / threat context over raw severity counts), compensating controls for legacy trust zones.

## Identity, Authentication, and Authorization

- **Authentication and session hygiene:** Authentication (AuthN) vs. Authorization (AuthZ) vs. Audit/Accounting, delegated auth and federation (OAuth 2.1, OIDC, PKCE, short-lived access tokens, refresh token rotation, sender-constrained tokens / DPoP), mutual TLS (mTLS), phishing-resistant MFA (WebAuthn / passkeys), session fixation and hijacking prevention, secure cookie flags (`HttpOnly`, `Secure`, `SameSite`).
- **Access control and authorization flaws:** Role-Based (RBAC), Attribute-Based (ABAC), Relationship-Based (ReBAC), and Capability-Based Access Control, Broken Object-Level Authorization (BOLA / IDOR), Broken Function-Level Authorization (BFLA), Broken Object Property-Level Authorization (BOPLA / mass assignment), horizontal vs. vertical privilege escalation, default-deny policy evaluation.

## Applied Cryptography and Secret Management

- **Cryptographic primitives and pitfalls:** Confidentiality, integrity, authenticity, non-repudiation; Authenticated Encryption with Associated Data (AEAD — avoiding unauthenticated modes or encrypt-and-MAC hazards), symmetric vs. asymmetric cryptography, MACs (HMAC) and digital signatures, cryptographic hash vs. key-derivation KDF (HKDF) vs. salted memory-hard password KDFs (Argon2id, scrypt), cryptographically secure PRNGs (CSPRNG), nonce/IV reuse hazards, forward secrecy, PKI and certificate validation.
- **Keys and secret lifecycle:** Envelope encryption (Data Encryption Key wrapped by Key Encryption Key), key rotation and cryptographic agility, constant-time secret comparison (preventing timing side-channels), secret hygiene, zeroization, structured log/error redaction, short-lived dynamic credentials over static long-lived secrets.

## Application, API, and Systems Vulnerability Classes

- **Injection and web/API classes:** Injection families (SQL, OS command, server-side template / SSTI, LDAP/XPath, direct and indirect prompt injection), parameterized queries and context-aware output encoding, Cross-Site Scripting (XSS — reflected, stored, DOM) and Content Security Policy (CSP), Cross-Site Request Forgery (CSRF — SameSite, Origin validation, anti-CSRF tokens), Server-Side Request Forgery (SSRF — egress allowlisting, metadata endpoint blocking), open redirect, clickjacking.
- **Parsing, protocol, and systems flaws:** Path traversal and symlink races, unsafe deserialization, prototype pollution, HTTP request smuggling, ReDoS (catastrophic regex backtracking), memory-safety flaws (buffer overflow, use-after-free, integer overflow), TOCTOU (Time-of-Check to Time-of-Use) races, replay attacks, side-channel attacks (timing, cache, padding/error oracles).

## Isolation, Privacy Engineering, and Supply Chain

- **Execution and tenant isolation:** Execution sandboxing (process/namespace/cgroup isolation, syscall filtering, capability dropping, microVMs, language/VM isolates), egress filtering and network policies, multi-tenant isolation models (silo, pool, bridge), mandatory tenant-context propagation, row-level access isolation.
- **Privacy engineering:** LINDDUN privacy threat modeling, data classification and minimization, purpose limitation, pseudonymization vs. anonymization, encryption in transit and at rest, explicit retention schedules and cryptographic erasure (crypto-shredding).
- **Software supply chain:** Dependency pinning and lockfile integrity checksums, transitive dependency auditing, typosquatting and dependency confusion prevention, Software Bill of Materials (SBOM), signed build provenance and supply-chain integrity levels (SLSA), hermetic reproducible builds, automated security scanning (SAST, DAST, SCA, secret scanning).
