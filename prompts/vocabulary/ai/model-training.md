# Model Training

## Scaling Laws, Corpus Curation, and Context Extension

- Compute-optimal vs. inference-optimal over-training scaling laws
- Loss-to-downstream capability prediction and scaling-law extrapolation
- Pretraining corpus curation, domain weighting, and quality filtering
- Fuzzy deduplication (MinHash-LSH) and exact substring deduplication
- Benchmark decontamination (n-gram and embedding overlap screening)
- Data-mixture annealing, mid-training curricula, and domain upsampling
- Tokenizer fertility, vocabulary size, and byte-fallback UTF-8 coverage
- Sequence packing with cross-document attention masking
- Positional-encoding context extension (RoPE scaling, YaRN, ALiBi)
- Synthetic data generation, verifier rejection sampling, and diversity
- Model-collapse prevention (human-data mixing and decay monitoring)

## Distributed Pretraining and Optimization Systems

- Distributed 3D parallelism (data, tensor, and pipeline sharding)
- Replicated data parallelism vs. sharded-state parallelism (ZeRO-style parameter, gradient, and optimizer sharding)
- Ring-attention context parallelism for long-sequence sharding
- Pipeline-bubble schedules (1F1B, interleaved, zero-bubble stages)
- Communication-computation overlap (async all-gather, reduce-scatter)
- Mixed-precision training (BF16, FP8 loss scaling, FP32 master weights)
- Activation checkpointing (selective recomputation for HBM headroom)
- Optimizer stability (AdamW, decoupled weight decay, clipping, z-loss)
- Learning-rate schedules (warmup, cosine decay, Warmup-Stable-Decay)
- Training stability diagnostics (loss spikes, grad norms, dead experts)
- Asynchronous fault-tolerant checkpointing and elastic-node recovery

## Post-Training, PEFT, and Preference Alignment

- Supervised Fine-Tuning (SFT) with loss masking on prompt tokens
- Parameter-Efficient Fine-Tuning (PEFT): LoRA rank and target modules
- Quantized adapters (QLoRA 4-bit base, paged optimizers) and DoRA
- Multi-adapter serving composition and zero-latency LoRA weight merging
- Preference alignment via RLHF/PPO with KL-divergence anchoring
- Direct preference optimization (DPO, KTO unpaired, ORPO reference-free)
- Outcome Reward Models (ORM) vs. Process Reward Models (PRM)
- Reinforcement Learning with Verifiable Rewards (RLVR) on code/math
- Group Relative Policy Optimization (GRPO) without a value critic
- On-policy vs. off-policy sampling and reward-model over-optimization

## Distillation, Merging, and Production Training Hygiene

- Knowledge distillation (logit KL matching and hidden-state alignment)
- Reasoning-trace distillation (verifier-filtered trajectory transfer)
- Catastrophic forgetting mitigation (replay buffers and anchor mixes)
- Alignment tax measurement (safety gains vs. capability regressions)
- Weight-space model merging (SLERP spherical interpolation, arithmetic)
- Interference-resolving merges (TIES sign election, DARE delta drop)
- Training-serving skew detection (preprocessing and tokenizer parity)
- Point-in-time feature-store joins preventing temporal target leakage
- Dataset lineage manifests, seed logging, and reproducible training
- Model publish vs. public release (registering a versioned checkpoint in an internal model registry with dataset/code lineage, evaluation gate, and permitted internal use vs. external or public model distribution requiring separate release, safety, and licensing sign-off)
- Model card and promotion gate (documenting intended scope, evaluation limits, known failure modes, and explicit promotion criteria before moving a trained checkpoint from experimentation to staging or production serving)
