# Generative Media

## Generative Backbones

- Pixel-space vs. latent-space diffusion and VAE latent compression
- VAE channel capacity, fine-detail artifacts, and tiled decoding
- Latent space and learned prior (a compact learned space where similar things lie close together, and a learned sense of what is likely; staying near both limits odd results)
- Flow matching and rectified-flow straight ODE velocity trajectories
- U-Net vs. Diffusion Transformer denoising backbones (convolutional vs. DiT / MMDiT)
- Noise schedules (linear, cosine, log-SNR, resolution-shifted steps)
- Deterministic ODE vs. stochastic SDE solvers (DDIM, Euler, DPM++)
- Few-step consistency, adversarial, and trajectory distillation
- Classifier-Free Guidance / CFG fidelity-vs.-diversity tradeoffs
- Negative prompting, dynamic thresholding, and guidance distillation
- Native aspect-ratio bucketing and multi-resolution position scaling

## Controllable Synthesis

- Aesthetic defaults / default look (whatever a request leaves open gets the model's usual look, which differs by model, so state style, light, and framing)
- Spatial conditioning / ControlNet (an add-on adapter takes the layout from a depth, edge, pose, normal, or mask image that stays unseen; use it when rewording the prompt fails)
- Multi-adapter weighting, step scheduling, and conflict resolution
- Generative rendering / geometry-guided generation (a rough 3D scene fixes staging, motion, and camera; the model adds surfaces, light, and detail, so direct in 3D first)
- Reference-image style and subject cross-attention conditioning
- Assigning roles to references (say what each picture lends, such as subject, style, or light, and what to ignore; otherwise other parts of it can show up in the result)
- Subject and style LoRAs (small add-ons, trained on a few pictures to repeat one character or look, often via a trigger word; overtrained, they copy pose and setting)
- Inpainting vs. outpainting (a model redraws the part under a mask vs. adds new picture past the edges; soften the mask's border so that the join does not show)
- Unmasked-region preservation / background preservation (an edit can also change areas outside its mask; paste the original back over them through a soft-edged mask, then compare)
- Regional prompting and attention-mask spatial subject isolation
- Concept bleeding / attribute leakage (traits of one subject slip into another, so two people share a face; give each its own prompt and its own region or pass)
- Image-to-image denoising strength (fidelity vs. reinterpretation)
- Instruction-based image editing (a plain command such as 'remove the rope' changes a picture without a mask; other parts can change too, so compare with the original)
- Post-editing vs. re-rolling (a person keeps the good parts of a generated result and corrects the rest vs. prompts again for a new one, which can lose them)
- Multi-pass refinement and tiled latent upscaling without tile seams
- Seed determinism, hardware numeric variance, and prompt sweeps
- Text overlay vs. in-image text (words and logos that must be exact are laid on top afterward, in space left for them, vs. drawn by the model, which can garble them)
- Chroma key background vs. native transparency (subject made on a flat color it does not contain, then cut out, may keep a fringe, vs. true see-through pixels, which some models only fake)
- Character consistency / subject consistency (a person, costume, or prop keeps its look in every picture; reuse one turnaround sheet of all sides, not the last result, or errors add up)

## Video Synthesis

- Spatiotemporal video synthesis (3D causal VAEs, temporal attention)
- Text-to-video vs. image-to-video vs. video-to-video (from words alone vs. a still that sets the look, so describe the motion, vs. footage that gets a new look but keeps its layout and movement)
- Temporal coherence / temporal consistency vs. identity persistence (neighboring frames agree, with no flicker, vs. a face stays the same person all through; judge in motion, and check the physics too)
- Morphing vs. identity drift (limbs or overlapping subjects melt together or change shape vs. a face, outfit, or product slowly loses its own details; check crossings)
- Cross-shot consistency / multi-shot consistency (people, places, and props change when shots are generated alone; feed the same approved references and descriptions into every one)
- Motion-trajectory, optical-flow, and explicit camera-path conditioning
- Motion transfer (filmed acting, the driving video, moves a character in a still picture; act instead of describing, and check the start pose the tool needs)
- Face swap vs. face reenactment (another person's face is laid onto a filmed performance vs. a face stays the same but copies someone else's expressions)
- First-and-last-frame video / keyframe interpolation vs. video extension (the model fills in movement between two approved stills vs. continues a clip past its end; repeated extension can drift)

## Neural Audio Synthesis

- Neural audio codecs using Residual Vector Quantization / RVQ tokens
- Autoregressive and flow-matching speech synthesis (prosody, cloning)
- Voice conversion / voice changer vs. text-to-speech (an acted take gets another voice but keeps its timing and feeling vs. a model guessing the delivery from written words)
- Conditional music, stem accompaniment, and video-synced Foley synthesis
- Audio-visual lip-sync and transient beat-alignment conditioning
- Visual dubbing (the mouth in finished footage is redrawn to fit translated or rewritten speech; check side views and partly covered faces)

## Generative 3D Synthesis

- Image-to-3D and text-to-3D generation (a model builds an object from a picture or words, for example by multi-view diffusion or score distillation; it invents the unseen sides)
- Neural radiance fields and 3D Gaussian-splat priors from sparse views
- Generative-3D mesh topology gaps (retopology, UV seams, de-lighting)

## Perceptual Evaluation

- Distributional image quality metrics (FID and Kernel Inception KID)
- Prompt-alignment and aesthetic preference reward scoring
- Vision-language model / VLM (answers questions about pictures or video in words; good for captions and first checks; it can miss small details, so give it close crops)
- Video quality evaluation (FVD, temporal flicker, motion smoothness)
- Object permanence test / disappear-and-reappear test (hide a thing, or turn the camera away and back; if it returns changed for no reason, the model does not remember the scene)
- Geometric consistency / 3D consistency (rigid things keep one shape and correct perspective as the view moves; generated pictures often fail, so take no measurements from them)
- Conservation of mass (matter can move, mix, or change form, but its total amount stays the same; generated video often breaks this, so compare amounts over time)
- Audio generation metrics (FAD, speaker similarity, speech WER)
- Artifact triage (check the weak spots: hands, teeth, lettering, shadows, reflections, unworkable objects, and extra faces on 3D heads, the Janus problem)
- AI slop (low-effort, low-quality generated content that nobody asked for; it can look polished yet say nothing; fixing visible errors is not enough)

## Provenance Hygiene

- Style-memorization, near-duplicate, and licensing-provenance audits
- Synthetic-media provenance hygiene (watermarks, parameter manifests)
- Content-credential / C2PA cryptographic edit-chain provenance manifests

## Multi-Model Draft Governance

- Multi-model candidate routing matrices (task-to-backbone quality and cost selection)
- Immutable draft-revision lineage DAGs (parent prompt, seed, and edit ancestry)
- Reproducible generation lockfiles (pinned weights, sampler, seed, and conditioning hashes)
- Draft-to-production promotion gates (human review, metric thresholds, and rights clearance)
