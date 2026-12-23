# Generative Media

## Diffusion, Flow Matching, and Generative Backbones

- Pixel-space vs. latent-space diffusion and VAE latent compression
- VAE channel capacity, fine-detail artifacts, and tiled decoding
- Flow matching and rectified-flow straight ODE velocity trajectories
- Diffusion Transformers (DiT / MMDiT) vs. U-Net denoising backbones
- Noise schedules (linear, cosine, log-SNR, resolution-shifted steps)
- Deterministic ODE vs. stochastic SDE solvers (DDIM, Euler, DPM++)
- Few-step consistency, adversarial, and trajectory distillation
- Classifier-Free Guidance (CFG) fidelity-vs.-diversity tradeoffs
- Negative prompting, dynamic thresholding, and guidance distillation
- Native aspect-ratio bucketing and multi-resolution position scaling

## Spatial Control, Editing, and Consistency Workflows

- Spatial conditioning adapters (depth, edge, pose, normal, mask maps)
- Multi-adapter weighting, step scheduling, and conflict resolution
- Reference-image style and subject cross-attention conditioning
- Subject and style LoRAs (rank tuning, regularization, trigger hygiene)
- Inpainting, outpainting, and feathered latent masking for local edits
- Regional prompting and attention-mask spatial subject isolation
- Image-to-image denoising strength (fidelity vs. reinterpretation)
- Multi-pass refinement and tiled latent upscaling without tile seams
- Seed determinism, hardware numeric variance, and prompt sweeps
- Character and asset turnaround sheets with multi-view consistency

## Spatiotemporal Video, Neural Audio, and 3D Synthesis

- Spatiotemporal video synthesis (3D causal VAEs, temporal attention)
- Temporal coherence, identity persistence, and physics plausibility
- Motion-trajectory, optical-flow, and explicit camera-path conditioning
- Keyframe interpolation, video restyling, and autoregressive extension
- Neural audio codecs using Residual Vector Quantization (RVQ) tokens
- Autoregressive and flow-matching speech synthesis (prosody, cloning)
- Conditional music, stem accompaniment, and video-synced Foley synthesis
- Audio-visual lip-sync and transient beat-alignment conditioning
- Generative 3D multi-view diffusion priors and Score Distillation (SDS)
- Neural radiance fields and 3D Gaussian-splat priors from sparse views
- Generative-3D mesh topology gaps (retopology, UV seams, de-lighting)

## Perceptual Evaluation and Provenance Hygiene

- Distributional image quality metrics (FID and Kernel Inception KID)
- Prompt-alignment and aesthetic preference reward scoring
- Video quality evaluation (FVD, temporal flicker, motion smoothness)
- Audio generation metrics (FAD, speaker similarity, speech WER)
- Artifact triage (anatomy errors, text legibility, 3D Janus faces)
- AI slop (low-quality generated content, often with errors, that nobody asked for)
- Style-memorization, near-duplicate, and licensing-provenance audits
- Synthetic-media provenance hygiene (watermarks, parameter manifests)
- Content-credential (C2PA) cryptographic edit-chain provenance manifests

## Multi-Model Draft Governance

- Multi-model candidate routing matrices (task-to-backbone quality and cost selection)
- Immutable draft-revision lineage DAGs (parent prompt, seed, and edit ancestry)
- Reproducible generation lockfiles (pinned weights, sampler, seed, and conditioning hashes)
- Draft-to-production promotion gates (human review, metric thresholds, and rights clearance)
