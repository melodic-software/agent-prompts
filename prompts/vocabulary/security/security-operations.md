# Security Operations

## Threat Frameworks

- MITRE ATT&CK adversary tactics and techniques mapping (indexing detection coverage and telemetry gaps against intrusion behaviors)
- MITRE D3FEND defensive countermeasure taxonomy (model, harden, detect, isolate, deceive, evict, and restore controls)
- Cyber kill-chain and attack-path stage modeling (breaking multi-stage intrusions before lateral movement or exfiltration)

## Detection Engineering

- Detection-as-Code / DaC lifecycle (version-controlled detection rules with unit tests, replay fixtures, and CI gating)
- Detection rule fidelity and precision-recall calibration (balancing true-positive coverage against analyst triage load)
- Detection suppression and allowlist expiry hygiene (time-bounded, peer-reviewed tuning rules preventing blind-spot rot)
- Security Information and Event Management / SIEM correlation pipelines (normalizing, enriching, and correlating security logs)
- Security Orchestration, Automation, and Response / SOAR playbooks (automated enrichment with approval gates for containment)
- Benign-positive and false-positive alert tuning (curbing SOC analyst alert fatigue without masking stealthy abuse)
- Risk-based alerting and multi-signal correlation (aggregating low-confidence weak signals into high-fidelity incident alerts)

## Proactive Threat Hunting

- Hypothesis-driven proactive threat hunting (searching telemetry for unalerted adversary activity beyond static signatures)
- Indicators of Compromise / IOC vs. behavioral TTP detections (ephemeral artifact matching vs. Pyramid of Pain behavioral analytics)
- Deception engineering and canary honeytokens (high-fidelity, low-false-positive tripwire credentials and decoy assets signaling intrusion)
- Purple-team adversary emulation and continuous detection validation (pairing offensive TTP replay with live rule verification)

## Security Incident Response

- NIST SP 800-61r3 risk-integrated incident response (aligning Govern, Identify, Protect, Detect, Respond, and Recover functions)
- Security incident triage, severity classification, and escalation (scoping confirmed compromises and legal notification triggers)
- Containment, eradication, and clean-state recovery sequencing (isolating hosts before evicting persistence and rebuilding cleanly)
- Compromised-credential blast-radius containment and token revocation (freezing principals, blocking egress, and purging sessions)
- Persistence-mechanism hunting and secret-rotation sequencing (clearing rogue keys, scheduled tasks, and federated trusts)
- Attacker dwell time vs. Mean Time to Contain / MTTC (initial access to detection vs. detection to containment)
- Security tabletop exercises and breach simulation drills (rehearsing executive escalation, legal notice, and containment decisions)
- Security post-incident review and detection feedback loops (converting attacker TTPs into permanent detections and hardening)

## Digital Forensics

- Order of volatility forensic acquisition (capturing live RAM, active sockets, and process trees before disk imaging or teardown)
- Cryptographic forensic evidence chain-of-custody (write-blocked imaging, SHA-256 hashing, and tamper-evident custody logs)
- Host, cloud control-plane, and identity timeline reconstruction (correlating audit trails to establish initial access and dwell time)
- Tamper-evident forensic log retention and isolated archive storage (preventing attacker log-wiping in compromised accounts)

## Vulnerability Operations

- Coordinated Vulnerability Disclosure / CVD intake and triage (security contact policies, safe harbor, and embargo coordination)
- Risk-tiered vulnerability remediation SLAs (binding patch deadlines to exploitability, KEV status, and asset exposure)
- Vulnerability backlog exception governance (documented compensating controls and hard expiration dates for deferred patches)
