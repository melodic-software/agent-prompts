# Graphics Scalability

## Hardware Detection

- Hardware tier auto-detection by probe vs. by start-up benchmark (reads GPU, VRAM, CPU, and HDR specs vs. runs a short CPU/GPU test; either proposes initial quality tiers)
- Software renderer / software adapter (the CPU stands in for the graphics card, as SwiftShader or WARP does on many test servers; ignore timings taken there)
- Live VRAM budget meter projecting memory delta per graphics toggle before apply
- Real-time CPU, GPU, system-RAM, and VRAM utilization telemetry breakdown
- Built-in deterministic hardware stress benchmark reporting min, average, and 1%-low FPS alongside p99 frame time
- Benchmark frametime histogram and CPU-bound vs. GPU-bound bottleneck split report
- Cold-boot PSO shader pre-warming screen with progress bar (prevents shader-compilation stutter during play, not hitches from loading the world)
- Integrated-GPU and handheld power-envelope fallback profiles (battery and thermal caps)
- Live-apply vs. restart-required graphics setting badges with revert-on-timeout confirmation

## Quality Scalability Tiers

- Structured scalability tier ladders (Off, Low, Medium, High, Ultra, Extreme)
- Performance mode vs. quality mode (a game favors frame rate vs. resolution and detail; say which to protect before tuning, as one costs the other)
- Shadow cascade resolution, draw distance, and soft-shadow sample count tiers
- Volumetric fog, cloud, and light-shaft froxel resolution and ray-march step budgets
- Reflection fidelity tiers (probe fallback, screen-space, hybrid ray-traced reflections)
- Foliage density, grass draw distance, and ground-clutter culling radius sliders
- Geometry LOD bias, mesh-streaming distance, and tessellation factor controls
- Texture streaming pool sizing, mip-bias caps, and anisotropic filtering levels (`2x`–`16x`)
- Ambient occlusion method selection (off, screen-space, horizon-based, ray-traced)
- Post-processing individual toggles (motion blur, depth of field, bloom, grain, chromatic aberration)
- Particle simulation budget and transparent overdraw quality ceilings

## Display Presentation

- Exclusive fullscreen vs. borderless windowed vs. windowed presentation modes
- Target display adapter, monitor output, native resolution, and aspect-ratio selection
- Refresh-rate selection paired with independent foreground and background FPS limiters
- Adaptive sync / variable refresh rate / VRR vs. fixed VSync (display tracks frame rate to prevent tearing vs. fixed cadence that can stutter, with VSync fallback outside VRR range)
- HDR calibration controls (peak luminance nits, paper-white UI brightness, black-floor level)
- Reference gamma and brightness alignment bars for SDR display calibration
- Low-latency input-to-display render-queue pacing (single-frame queue cap and just-in-time sync)
- Safe-zone overscan margins and ultrawide HUD-centering constraints

## Neural Upscaling

- Render resolution vs. output resolution (size at which the 3D scene is drawn vs. size sent to the screen; draw text and menus at the second to keep them sharp)
- Spatial vs. temporal neural super-resolution reconstruction pipelines
- Render-scale quality presets with custom scale sliders (Quality, Balanced, Performance, Ultra Performance tiers)
- Native-resolution temporal neural anti-aliasing (full internal resolution without downscaling)
- Post-upscale adaptive sharpening slider (tuned to avoid ringing and haloing)
- Optical-flow and motion-vector multi-frame generation (interpolated intermediate frames)
- Base-framerate latency floors gating frame generation to prevent sluggish input feel
- HUD and UI post-interpolation bypass compositing (preventing smeared overlays on generated frames)
- Disocclusion, thin-wire, and transparent-surface upscaler artifact mitigation
- Dynamic resolution floor and ceiling bounds coupled to temporal upscaler targets
