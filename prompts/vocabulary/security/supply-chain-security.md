# Supply Chain Security

## Source Pipeline Integrity

- Source repository branch protection and multi-party review (preventing unilateral malicious source commits)
- Two-person release approval and protected deployment environments (requiring independent human sign-off before signing)
- Immutable commit-SHA workflow and reusable-step pinning (blocking mutable tag-repointing supply-chain hijacks)
- Untrusted pull-request script-injection defense (blocking shell interpolation of branch names, titles, and commit metadata)
- Least-privilege workflow token permissions (default read-only job scopes preventing unauthorized write escalation)
- Pre-receive secret push protection and automated credential revocation (blocking leaked keys before commit ingestion)
- Secret scanning across repository history and build artifacts (detecting leaked credentials in version-control history, logs, and packages)
- Token-less trusted package publishing (OIDC workload federation minting short-lived publish grants over stored registry keys)

## Dependency Trust Controls

- Lockfile tamper detection and cryptographic checksum enforcement (blocking silent upstream package substitution)
- Transitive dependency auditing (evaluating deep dependency graphs for unmaintained packages and anomalous releases)
- Typosquatting and dependency confusion prevention (namespace reservation and private-scope priority rules)
- Curated private package proxy mirrors and release cooldown windows (quarantining newly published versions before adoption)
- Package install-script confinement (disabling arbitrary post-install lifecycle hooks during dependency resolution)
- Upstream package security posture scoring (evaluating maintainer hygiene, code review, and fuzzing health before adoption)
- Software Bill of Materials / SBOM (machine-readable component and license inventories in SPDX or CycloneDX)

## Build Provenance Attestation

- SLSA signed build provenance and supply-chain integrity levels
- Hardened isolated build-platform provenance (non-forgeable builder identity isolating build control plane from job code)
- in-toto provenance attestations (signed subject-digest envelopes binding artifacts to build inputs and invocations)
- Build-input dependency resolution capture (recording exact resolved source commits and fetched digests inside provenance)
- Multi-party bit-for-bit rebuild verification (independent builders cross-checking artifact digests to detect host compromise)

## Artifact Distribution Trust

- Artifact signing and verification (cryptographically binding release binaries and packages to publisher identities)
- Keyless OIDC-backed artifact signing (short-lived ephemeral signing certificates bound to verified workload identities)
- Append-only cryptographic signing transparency logs (tamper-evident Merkle ledgers proving signature inclusion at issuance time)
- The Update Framework / TUF compromise-resilient metadata roles (root, targets, snapshot, and timestamp key separation; snapshot consistency blocks mix-and-match)
- Threshold signing, metadata versioning, and expiry freshness (limiting the impact of compromised keys, rejecting rollbacks, and detecting potential freezes at expiry)
- Provenance policy enforcement at release consumption (rejecting unsigned, expired, or unattested third-party artifacts)
