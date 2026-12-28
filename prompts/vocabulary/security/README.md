# Security

Threat modeling, defensive architecture, supply-chain security, security operations, authentication/authorization identity, applied cryptography, and data privacy controls.

## Vocabulary Index

### Defense

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Security | [security.md](security.md) | Universal, Backend | `supply-chain-security`, `security-operations`, `identity`, `cryptography`, `privacy`, `ai-security`, `adversarial-testing` | Threat modeling, trust boundaries, application and runtime vulnerabilities, DAST/IAST, and execution sandboxing |
| Supply Chain Security | [supply-chain-security.md](supply-chain-security.md) | Universal, Backend | `security`, `cryptography`, `build-systems`, `continuous-integration`, `release-engineering` | Source pipeline integrity, dependency trust, SBOMs, SLSA build provenance, artifact signing, and TUF distribution trust |
| Security Operations | [security-operations.md](security-operations.md) | Backend, Distributed | `security`, `observability`, `reliability`, `identity`, `adversarial-testing`, `incident-management` | MITRE ATT&CK/D3FEND, detection engineering, SIEM/SOAR, threat hunting, incident response, digital forensics, and CVD |
| Cryptography | [cryptography.md](cryptography.md) | Backend, Distributed | `security`, `supply-chain-security`, `identity`, `networking`, `privacy`, `local-first-sync` | AEAD, key management, signatures, hashing, password storage, and protocol hygiene |

### Trust

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Identity | [identity.md](identity.md) | Web, Backend | `security`, `security-operations`, `cryptography`, `privacy`, `api-design` | Authentication, authorization models, session/token lifecycles, federation, and least privilege |
| Privacy | [privacy.md](privacy.md) | Universal, Backend | `security`, `identity`, `ethical-design`, `data-engineering` | Data minimization, anonymization, consent, retention lifecycles, and regulatory controls |
