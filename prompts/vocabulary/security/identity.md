# Identity

## Authentication and Federation

- Authentication (AuthN) vs. Authorization (AuthZ) vs. Audit
- Passwordless and phishing-resistant MFA (WebAuthn / passkeys, FIDO2)
- Delegated authorization and federation (OAuth 2.1, OIDC, SAML)
- Authorization Code with PKCE
- Short-lived access tokens
- Refresh token rotation and reuse detection
- Sender-constrained tokens (DPoP, mTLS certificate-bound)
- Mutual TLS (mTLS)
- Token introspection vs. stateless JWT validation
- JWT pitfalls (`alg: none`, key confusion, `aud` / `iss` / `exp` checks)
- Step-up authentication
- Credential stuffing and brute-force defenses

## Session and Credential Lifecycle

- Session fixation prevention
- Session hijacking prevention
- Session rotation on privilege change
- Absolute vs. idle session timeouts
- Server-side revocation and token blocklisting
- Continuous Access Evaluation (CAE) and real-time revocation
- Secure cookie attributes (`HttpOnly`, `Secure`, `SameSite`)
- Account takeover (ATO) recovery hygiene
- Identity lifecycle provisioning and deprovisioning (SCIM)

## Access Control Models

- Role-Based Access Control (RBAC)
- Attribute-Based Access Control (ABAC)
- Relationship-Based Access Control (ReBAC / tuple graphs)
- Capability-Based Access Control
- Discretionary (DAC) vs. Mandatory Access Control (MAC)
- Default-deny policy evaluation
- Policy-as-Code with Policy Decision Point (PDP) and Enforcement Point (PEP)
- Separation of Duties (SoD)
- Just-in-Time (JIT) and ephemeral privilege elevation

## Authorization Vulnerabilities

- Broken Object-Level Authorization (BOLA / IDOR)
- Broken Function-Level Authorization (BFLA)
- Broken Object Property-Level Authorization (BOPLA / mass assignment)
- Horizontal privilege escalation
- Vertical privilege escalation
- Cross-tenant authorization bypass
- Confused deputy delegation flaw

## Workload and Machine Identity

- Cryptographic workload identity
- Short-lived workload attestation and SVIDs (ephemeral X.509 / JWT tokens)
- OAuth 2.0 Token Exchange (RFC 8693) for delegation and impersonation
- Service-to-service identity propagation (on-behalf-of vs. impersonation)
- Eliminating static long-lived API keys
- Least-privilege scoped machine tokens
