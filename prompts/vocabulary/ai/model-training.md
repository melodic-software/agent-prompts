# Model Training

## Pretraining Foundations

- Inductive bias (assumptions built into a model before training, such as that nearby pixels belong together; good ones save data, wrong ones hurt results)
- Loss function (the score of how wrong an answer is, which training lowers; a model learns only what it rewards, so score each kind of error that matters)
- Compute-optimal vs. inference-optimal over-training scaling laws
- Loss-to-downstream capability prediction and scaling-law extrapolation
- Data-centric AI (improve the examples before the model's design: find where it fails, then fix wrong labels or add examples of exactly that case)
- Pretraining corpus curation, domain weighting, and quality filtering
- Fuzzy MinHash-LSH and exact substring deduplication
- Benchmark decontamination (n-gram and embedding overlap screening)
- Data-mixture annealing, mid-training curricula, and domain upsampling
- Tokenizer fertility, vocabulary size, and byte-fallback UTF-8 coverage
- Sequence packing with cross-document attention masking
- Positional-encoding context extension (RoPE scaling, YaRN, ALiBi)
- Domain gap / domain shift (a model does worse where real use differs from its examples; a smaller set close to real use can beat a larger general one)
- Data augmentation (examples are recolored, turned, cropped, or recombined at random as they load, so a small set teaches more; the right answer must still hold)
- Synthetic data generation, verifier rejection sampling, and diversity
- Synthetic training data from rendering (each picture comes with exact outlines, distances, and positions as its answers; vary the renders, and test on real pictures)
- Domain randomization (light, materials, clutter, and camera vary at random within set ranges, so a model trained on renders copes with reality; log the seed)
- Model-collapse prevention (human-data mixing and decay monitoring)

## Distributed Pretraining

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

## Fine-Tuning Adaptation

- Paired training data / labeled examples (each input comes with its known right answer; keep a slow but exact method, because it can supply the answers that teach a fast one)
- Supervised Fine-Tuning / SFT with loss masking on prompt tokens
- Parameter-Efficient Fine-Tuning / PEFT via LoRA rank and target modules
- QLoRA and DoRA adapters (QLoRA: LoRA on a 4-bit base with paged optimizers; DoRA: weights split into magnitude and direction; combinable)
- Multi-adapter serving composition and zero-latency LoRA weight merging

## Preference Alignment

- Preference alignment via RLHF/PPO with KL-divergence anchoring
- Direct preference optimization (DPO, KTO unpaired, ORPO reference-free)
- Outcome Reward Models vs. Process Reward Models (ORM vs. PRM)
- Reinforcement Learning with Verifiable Rewards / RLVR on code/math
- Group Relative Policy Optimization / GRPO without a value critic
- On-policy vs. off-policy sampling and reward-model over-optimization

## Model Consolidation

- Knowledge distillation (logit KL matching and hidden-state alignment)
- Reasoning-trace distillation (verifier-filtered trajectory transfer)
- Catastrophic forgetting mitigation (replay buffers and anchor mixes)
- Alignment tax measurement (safety gains vs. capability regressions)
- Weight-space model merging (SLERP spherical interpolation, arithmetic)
- Interference-resolving merges (TIES sign election, DARE delta drop)

## Training Hygiene

- Training-serving skew detection (preprocessing and tokenizer parity)
- Point-in-time feature-store joins preventing temporal target leakage
- Dataset lineage manifests, seed logging, and reproducible training
- Model publish vs. public release (internal registry checkpoint with lineage, eval gate, and internal use vs. public release needing separate safety and licensing sign-off)
- Model card and promotion gate (intended scope, eval limits, known failure modes, and criteria before moving a checkpoint from experimentation to staging or production)
