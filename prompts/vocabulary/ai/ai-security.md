# AI Security

## Prompt Injection, Instruction Hierarchy, and Input Defenses

- Instruction-hierarchy enforcement (system, developer, user, data)
- Direct prompt injection and multi-turn jailbreak resistance
- Indirect prompt injection (retrieved docs, web pages, tool outputs)
- Cross-modal prompt injection (hidden text in images, audio, metadata)
- Hidden-markup indirect injection defense (asymmetric stop-only trust)
- Spotlighting (delimiting, datamarking, and encoding untrusted spans)
- Untrusted-data framing and structural delimiter isolation
- Dual-LLM privilege separation (quarantined reader vs. planner)
- Improper output handling (blocking downstream XSS, SQLi, and RCE)

## Agentic Threats, Tool Abuse, and Runtime Containment

- Agent goal hijacking and loop objective drift (OWASP Agentic risks)
- Persistent memory, retrieval-index, and cross-session context poisoning
- Tool misuse, tool-argument injection, and side-effect chaining
- Delegated-identity and confused-deputy tool abuse prevention
- Artifact-scope confinement (blocking out-of-scope recipient redirects)
- Covert-channel data exfiltration (image beacons, URL parameter leaks)
- Tiered action-classifier policy (allow, overridable deny, absolute deny)
- Four-axis policy-rule audit (clarity, completeness, conflicts, actionability)
- Ephemeral agent sandboxing and least-privilege capability scoping
- Input and output guardrail classifiers (policy and attack detection)
- PII, credential, and secret egress filtering across prompts and tools

## Data Poisoning, Model Theft, and Privacy Leakage

- Pretraining, fine-tuning, and retrieval-corpus poisoning attacks
- Sleeper backdoors and conditional triggers surviving safety tuning
- Model extraction and distillation theft via API query harvesting
- Membership inference and attribute inference against trained models
- Verbatim training-data memorization leakage and canary audits
- Embedding inversion attacks reconstructing text from dense vectors
- Weight supply-chain integrity (safe tensor formats avoiding pickle RCE)
- Multi-tenant inference isolation (KV-cache timing side channels)

## Adversarial Red-Teaming, Alignment Safety, and Provenance

- Automated adversarial red-teaming and jailbreak regression suites
- Safety evaluation tradeoffs (attack success vs. false-refusal rates)
- Deceptive alignment, eval awareness, and capability sandbagging
- Specification gaming, reward hacking, and covert scheming evals
- Mechanistic interpretability (linear probes for deception and intent)
- Sparse Autoencoders (SAEs) for monosemantic feature circuit auditing
- Activation steering and representation engineering for behavior control
- Statistical text watermarking (greenlist token-bias detection vs. paraphrasing)
- Imperceptible media watermarking and C2PA synthetic-media provenance
