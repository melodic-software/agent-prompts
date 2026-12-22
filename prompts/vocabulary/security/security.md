# Security

## Principles and Threat Modeling

- Principle of Least Privilege
- Defense in Depth
- Zero Trust Architecture (explicit verification, microsegmentation)
- NIST SP 800-207 Zero Trust components (Policy Engine, Admin, Enforcement Point)
- OWASP ASVS verification levels
- Fail-closed defaults vs. fail-open
- Complete mediation and economy of mechanism
- Separation of privilege and blast-radius containment
- Confused deputy problem
- Untrusted-data framing (separating control plane from data plane)
- Secure by design and secure by default
- Immutable audit logs
- Explicit trust boundaries and attack surface minimization
- Data-flow diagrams (DFDs)
- STRIDE and PASTA threat modeling
- Attack trees and abuse / misuse cases
- CVE reachability analysis, EPSS scoring, and VEX exploitability triage
- Compensating controls for legacy trust zones

## Web, API, and Injection Vulnerabilities

- SQL injection and parameterized queries
- OS command injection
- Server-Side Template Injection (SSTI)
- LDAP and XPath injection
- Direct and indirect prompt injection
- Context-aware output encoding
- Input canonicalization and allowlist validation
- Cross-Site Scripting (XSS — reflected, stored, DOM)
- Content Security Policy (CSP) and Trusted Types
- Cross-Site Request Forgery (CSRF — `SameSite`, `Origin`, tokens)
- Server-Side Request Forgery (SSRF — egress allowlists, DNS rebinding, metadata)
- XML External Entity (XXE) injection prevention
- Open redirect
- Clickjacking and framing protection
- Browser security headers (`HSTS`, `COOP`, `COEP`, `CORP`)
- CORS misconfiguration

## Parsing, Protocol, and Systems Flaws

- Path traversal and symlink races
- Unsafe deserialization
- Prototype pollution
- HTTP request smuggling and desync
- Catastrophic regex backtracking (ReDoS)
- Zip slip and decompression bombs
- Memory-safety flaws (buffer overflow, use-after-free, integer overflow)
- Replay attacks
- Algorithmic complexity denial of service

## Execution and Tenant Isolation

- Execution sandboxing
- Process, namespace, and cgroup isolation
- Syscall allowlist filtering and capability dropping
- MicroVMs and WebAssembly VM isolates
- Default-deny network policies and egress filtering
- Mandatory tenant-context propagation
- Row-level security (RLS)

## Software Supply Chain

- Dependency pinning and lockfile integrity checksums
- Transitive dependency auditing
- Typosquatting and dependency confusion prevention
- Software Bill of Materials (SBOM)
- Signed build provenance and supply-chain integrity levels (SLSA)
- Hermetic reproducible builds
- Artifact signing and verification
- Dynamic Application Security Testing (DAST) and runtime security probing
- Security scanning pipelines (SAST, IAST, SCA, secret scanning)
