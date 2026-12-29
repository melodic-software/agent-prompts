# LLM Inference

## Serving Performance

- Compute-bound prefill vs. memory-bandwidth-bound autoregressive decode
- Arithmetic intensity and hardware roofline regimes per inference phase
- Time to First Token / TTFT vs. prefill queuing delay
- Time Per Output Token and Inter-Token Latency jitter (TPOT, ITL)
- Goodput vs. raw token throughput (SLO-compliant requests vs. all generated tokens)
- Throughput-vs.-latency Pareto frontier across dynamic batch sizes
- Active- vs. total-parameter bandwidth in Mixture-of-Experts / MoE
- Prompt- and output-length variance skewing serving tail latency

## Request Scheduling

- Iteration-level continuous batching replacing static batch padding
- Chunked prefill interleaving long prompts with active decode steps
- Prefill-decode / P/D disaggregation and high-bandwidth KV transfer
- Radix-tree automatic prefix caching and prefix-aware request routing
- Preemption policies (KV-cache swap to host RAM vs. recomputation)

## KV-Cache Memory

- PagedAttention (virtual-memory KV block paging avoiding fragmentation)
- Copy-on-write KV block sharing across parallel samples and beams
- IO-aware tiled attention (FlashAttention-style SRAM fusion)
- Attention KV compression (MQA, GQA, and Multi-Head Latent MLA)
- Sliding-window, attention-sink, and heavy-hitter KV-cache eviction
- KV-cache quantization vs. context-capacity tradeoffs (FP8, INT8, INT4)

## Hardware Acceleration

- Post-Training Quantization vs. Quantization-Aware Training (PTQ vs. QAT)
- Weight-only vs. weight-activation quantization (W4A16, FP8, FP4, INT4)
- Model memory footprint (parameter count times bytes per parameter gives the memory for the weights; leave room for context, picture size, or clip length)
- Outlier-aware and Hessian-guided quantization (AWQ, GPTQ, SmoothQuant)
- Group-wise scaling, zero-point calibration, and per-token scales
- Kernel fusion (fused RMSNorm, RoPE, SwiGLU, and quantized GEMM/GEMV)
- Static accelerator graph capture eliminating host dispatch overhead

## Inference Parallelism

- Tensor parallelism (intra-node all-reduce bandwidth sensitivity)
- Pipeline parallelism (inter-stage bubble amortization)
- Context and sequence parallelism for long-context prefill sharding
- MoE expert parallelism (all-to-all dispatch and capacity factors)

## Decoding Acceleration

- Speculative decoding (draft proposal with exact target verification)
- Self-speculative, multi-head, and tree-structured token verification
- Draft acceptance sensitivity to temperature, domain shift, and batch
- Prompt-lookup and n-gram speculative matching for edit workloads
- FSM- and grammar-constrained structured decoding (compiled masks)
- Guided JSON-schema and regex decoding without boundary corruption

## Sampling Controls

- Temperature scaling and greedy decoding vs. stochastic sampling
- Truncation sampling (top-k, nucleus top-p, min-p, tail-free)
- Repetition, frequency, and presence penalties
- Logit bias, stop-sequence trimming, and beam vs. best-of-N selection
