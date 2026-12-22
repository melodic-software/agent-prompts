# LLM Inference

## Latency, Throughput, and Compute Asymmetry

- Compute-bound prefill vs. memory-bandwidth-bound autoregressive decode
- Arithmetic intensity and hardware roofline regimes per inference phase
- Time to First Token (TTFT) vs. prefill queuing delay
- Time Per Output Token (TPOT) and Inter-Token Latency (ITL) jitter
- Goodput (SLO-compliant request throughput) vs. raw token throughput
- Throughput-vs.-latency Pareto frontier across dynamic batch sizes
- Active- vs. total-parameter bandwidth in Mixture-of-Experts (MoE)
- Prompt- and output-length variance skewing serving tail latency

## Scheduling, Batching, and KV-Cache Memory

- Continuous (iteration-level) batching replacing static batch padding
- Chunked prefill interleaving long prompts with active decode steps
- Prefill-decode (P/D) disaggregation and high-bandwidth KV transfer
- PagedAttention (virtual-memory KV block paging avoiding fragmentation)
- Copy-on-write KV block sharing across parallel samples and beams
- Radix-tree automatic prefix caching and prefix-aware request routing
- Preemption policies (KV-cache swap to host RAM vs. recomputation)
- IO-aware tiled attention (FlashAttention-style SRAM fusion)
- Attention KV compression (MQA, GQA, and Multi-Head Latent MLA)
- Sliding-window, attention-sink, and heavy-hitter KV-cache eviction
- KV-cache quantization (FP8, INT8, INT4) vs. context-capacity tradeoffs

## Quantization, Kernel Efficiency, and Parallelism

- Post-Training Quantization (PTQ) vs. Quantization-Aware Training (QAT)
- Weight-only vs. weight-activation quantization (W4A16, FP8, FP4, INT4)
- Outlier-aware and Hessian-guided quantization (AWQ, GPTQ, SmoothQuant)
- Group-wise scaling, zero-point calibration, and per-token scales
- Kernel fusion (fused RMSNorm, RoPE, SwiGLU, and quantized GEMM/GEMV)
- Static accelerator graph capture eliminating host dispatch overhead
- Tensor parallelism (intra-node all-reduce bandwidth sensitivity)
- Pipeline parallelism (inter-stage bubble amortization)
- Context and sequence parallelism for long-context prefill sharding
- MoE expert parallelism (all-to-all dispatch and capacity factors)

## Decoding Acceleration and Sampling Controls

- Speculative decoding (draft proposal with exact target verification)
- Self-speculative, multi-head, and tree-structured token verification
- Draft acceptance sensitivity to temperature, domain shift, and batch
- Prompt-lookup and n-gram speculative matching for edit workloads
- FSM- and grammar-constrained structured decoding (compiled masks)
- Guided JSON-schema and regex decoding without boundary corruption
- Temperature scaling and greedy decoding vs. stochastic sampling
- Truncation sampling (top-k, nucleus top-p, min-p, tail-free)
- Repetition, frequency, and presence penalties
- Logit bias, stop-sequence trimming, and beam vs. best-of-N selection
