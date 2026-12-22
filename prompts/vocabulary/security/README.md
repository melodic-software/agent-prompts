# Security

Threat modeling, defensive architecture, authentication/authorization identity, applied cryptography, and data privacy controls.

## Vocabulary Index

### Defense

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Security | [security.md](security.md) | Universal, Backend | `identity`, `cryptography`, `privacy`, `ai-security`, `adversarial-testing` | Threat modeling, trust boundaries, vulnerability classes, sandboxing, and supply-chain defense |
| Cryptography | [cryptography.md](cryptography.md) | Backend, Distributed | `security`, `identity`, `networking`, `privacy` | AEAD, key management, signatures, hashing, password storage, and protocol hygiene |

### Trust

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Identity | [identity.md](identity.md) | Web, Backend | `security`, `cryptography`, `privacy`, `api-design` | Authentication, authorization models, session/token lifecycles, federation, and least privilege |
| Privacy | [privacy.md](privacy.md) | Universal, Backend | `security`, `identity`, `ethical-design`, `data-engineering` | Data minimization, anonymization, consent, retention lifecycles, and regulatory controls |
