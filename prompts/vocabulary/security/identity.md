# Identity

## Authentication Protocols

- Authentication / AuthN vs. Authorization / AuthZ vs. Audit
- Passwordless and phishing-resistant MFA (WebAuthn / passkeys, FIDO2)
- Delegated authorization and federation (OAuth 2.1, OIDC, SAML)
- Authorization Code with PKCE
- Short-lived access tokens
- Refresh token rotation and reuse detection
- Sender-constrained tokens (DPoP, mTLS certificate-bound)
- Mutual TLS / mTLS
- Token introspection vs. stateless JWT validation
- JWT pitfalls (`alg: none`, key confusion, `aud` / `iss` / `exp` checks)
- Step-up authentication
- Out-of-band verification (confirm a request over a channel known beforehand, not the one it came by, because voices, faces, and messages can be faked)
- Credential stuffing and brute-force defenses

## Session Lifecycle

- Session fixation prevention
- Session hijacking prevention
- Session rotation on privilege change
- Absolute vs. idle session timeouts
- Server-side revocation and token blocklisting
- Continuous Access Evaluation / CAE and real-time revocation
- Secure cookie attributes (`HttpOnly`, `Secure`, `SameSite`)

## Account Lifecycle

- Account takeover / ATO recovery hygiene
- SCIM identity lifecycle provisioning and deprovisioning

## Access Control Models

- Role-Based Access Control / RBAC
- Attribute-Based Access Control / ABAC
- Relationship-Based Access Control (ReBAC / tuple graphs)
- Capability-Based Access Control
- Discretionary vs. Mandatory Access Control (DAC vs. MAC)
- Default-deny policy evaluation
- Policy-as-Code with Policy Decision Point and Enforcement Point (PDP, PEP)
- Separation of Duties / SoD
- Just-in-Time / JIT and ephemeral privilege elevation

## Authorization Vulnerabilities

- Broken Object-Level Authorization (BOLA / IDOR)
- Broken Function-Level Authorization / BFLA
- Broken Object Property-Level Authorization (BOPLA / mass assignment)
- Horizontal privilege escalation
- Vertical privilege escalation
- Cross-tenant authorization bypass
- Confused deputy delegation flaw

## Workload Identity

- Cryptographic workload identity
- Short-lived workload attestation and SVIDs (ephemeral X.509 / JWT tokens)
- OAuth 2.0 Token Exchange for delegation and impersonation (RFC 8693)
- Service-to-service identity propagation (on-behalf-of vs. impersonation)
- Eliminating static long-lived API keys
- Least-privilege scoped machine tokens
