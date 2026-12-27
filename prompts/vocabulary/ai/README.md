# Artificial Intelligence

Classical machine learning, foundation model training, generative media synthesis, agentic orchestration, hybrid retrieval, LLM inference serving, runtime reliability, adversarial AI security, and empirical evaluation harnesses.

## Vocabulary Index

### Foundations

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Classical ML | [classical-ml.md](classical-ml.md) | AI, Backend | `model-training`, `ai-evals`, `data-engineering`, `information-retrieval` | Supervised tabular modeling, feature engineering, leakage-safe validation, calibration, time series, anomalies, ranking, and causal ML |
| Model Training | [model-training.md](model-training.md) | AI, Distributed | `llm-inference`, `classical-ml`, `generative-media`, `ai-evals`, `release-engineering`, `ai-security` | Scaling laws, corpus curation, distributed pretraining, PEFT/LoRA post-training, preference alignment, distillation, merging, model-registry publishing vs. public release, and model cards |
| Generative Media | [generative-media.md](generative-media.md) | AI, Media | `model-training`, `color-science`, `image-processing`, `compositing` | Diffusion/flow matching, spatial control/consistency, spatiotemporal video, neural audio, 3D synthesis, and provenance hygiene |

### Applications

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Agent Engineering | [agent-engineering.md](agent-engineering.md) | AI, Backend | `ai-reliability`, `ai-security`, `ai-evals`, `ai-interaction-design` | Tool contracts, context engineering, orchestration, memory boundaries, and multi-agent loops |
| AI Retrieval | [ai-retrieval.md](ai-retrieval.md) | AI, Backend | `information-retrieval`, `agent-engineering`, `ai-evals`, `classical-ml` | RAG chunking, hybrid retrieval, query transformation, reranking, and grounding faithfulness |

### Runtime

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| LLM Inference | [llm-inference.md](llm-inference.md) | AI, Backend, Distributed | `model-training`, `ai-reliability`, `runtime-performance`, `concurrency` | Prefill/decode asymmetry, continuous batching, KV-cache paging, quantization, GPU parallelism, speculative decoding, and sampling |
| AI Reliability | [ai-reliability.md](ai-reliability.md) | AI, Backend | `agent-engineering`, `llm-inference`, `ai-security`, `ai-evals` | Hallucination mitigation, calibrated abstention, fallback routing, schema repair, semantic caching, and quality-latency-cost SLOs |

### Assurance

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| AI Security | [ai-security.md](ai-security.md) | AI, Backend | `security`, `agent-engineering`, `ai-reliability`, `adversarial-testing` | Instruction hierarchy, prompt-injection defense, tool-abuse containment, poisoning/exfiltration resistance, and red-teaming |
| AI Evals | [ai-evals.md](ai-evals.md) | AI | `agent-engineering`, `ai-reliability`, `ai-security`, `testing` | Error analysis, datasets, rubric/judge calibration, trace grading, and regression gates |
