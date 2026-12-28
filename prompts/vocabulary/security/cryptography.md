# Cryptography

## Cryptographic Primitives

- Confidentiality, integrity, authenticity, and non-repudiation
- Symmetric encryption
- Asymmetric cryptography (public-key)
- Authenticated Encryption with Associated Data / AEAD
- Insecure encryption modes and compositions (ECB pattern leakage, CBC malleability without a MAC, encrypt-and-MAC)
- Message Authentication Codes / MAC and HMAC
- Digital signatures
- Ephemeral key agreement (Diffie-Hellman / ECDH)
- Cryptographic hash functions (preimage and collision resistance)
- Length-extension attacks
- Encryption in transit, at rest, and in use

## Key Derivation

- Key Derivation Functions (HKDF extract-and-expand)
- Salted memory-hard password KDFs (Argon2id, scrypt)
- Work-factor and cost-parameter tuning
- Per-record random salts and a shared pepper (a random value stored with each hash, and one secret for all hashes kept outside the database)
- Domain separation

## Cryptographic Randomness

- Cryptographically Secure PRNGs / CSPRNG
- Entropy sources
- Nonce / IV uniqueness and reuse hazards

## Public Key Infrastructure

- Public Key Infrastructure / PKI
- X.509 certificate chains and trust anchors
- Certificate validation (hostname, expiry, key usage, chain)
- Certificate revocation (CRL, OCSP stapling, short-lived certs)
- Certificate Transparency
- Certificate pinning tradeoffs

## Cryptographic Protocols

- Perfect Forward Secrecy / PFS
- Post-compromise security
- Hybrid classical and post-quantum key exchange and signatures (ML-KEM, ML-DSA)
- Threshold cryptography and multi-party computation / MPC signing

## Key Lifecycle

- Envelope encryption (DEK wrapped by KEK)
- Hardware-backed root of trust (HSM / KMS)
- Key rotation and re-wrapping
- Cryptographic agility (versioned cipher suites and algorithm IDs)
- Key separation (distinct signing and encryption keys)
- Secrets management and vaulting
- Memory zeroization
- Structured log and error secret redaction
- Short-lived dynamic credentials over static secrets

## Implementation Pitfalls

- Constant-time secret comparison
- Timing side-channel resistance
- Padding and error oracle prevention
- Canonical signature encoding (malleability prevention)
- Standardized audited primitives over custom cryptography
