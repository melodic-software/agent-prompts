# Game VFX

## Particle Simulation and Emitters

- CPU-simulated vs. GPU compute-driven particle emitters
- Geometric emitter shapes (point, sphere, cone, edge, skinned-mesh surface)
- Lifecycle curves (size, velocity, drag, rotation, alpha over normalized age)
- Curl-noise turbulence, vortex, and 3D vector-field advection
- World-space trailing vs. local-space attached simulation frames
- Camera-facing billboard, axis-locked, and velocity-stretched particles
- 3D mesh particles (debris shards, sparks, shells, stylized petals)
- Spline ribbon and weapon-arc trail emitters
- Sub-emitters (birth, collision, and death-triggered secondary bursts)
- Depth-buffer and analytic-plane particle bounce or kill collisions
- Soft depth-fade particles (eliminating harsh terrain intersection seams)
- Distance-cull and view-frustum particle sleep or warmup pre-roll
- Burst vs. distance-traveled vs. rate-over-time spawn modes

## VFX Shaders, Flipbooks, and Procedural Effects

- Flipbook / sub-UV animated sprite sheets (fire, explosions, splashes)
- Optical-flow motion-vector flipbook blending (smooth low-FPS playback)
- Six-way directional lightmap smoke flipbooks (dynamic multi-light relighting)
- Hand-drawn effect shapes (outlined smoke puffs, curls, impact spikes, and speed lines instead of soft clouds)
- Multi-layer UV panning and scrolling noise distortion
- Polar-coordinate radial shaders (portals, shockwaves, charge vortices)
- Smoothstep alpha erosion and dissolve with emissive burn edges
- 1D gradient-LUT colorization (remapping grayscale masks to temperature ramps)
- Fresnel energy shields with depth-intersection hit ripples
- Vertex Animation Textures / VAT (fluid, cloth, and rigid-fracture playback)
- Procedural electric arcs, laser beams, and jittered lightning ribbons
- Transient impact decals with distance fade and ring-buffer pooling
- Animated ground telegraph rings and area-of-effect fill indicators
- Emissive HDR intensity curves driving controlled selective bloom

## Distortion, Weather, and Environmental Destruction

- Screen-space heat-haze and radial shockwave refraction passes
- Layered rain, snow, and sandstorm weather sheets around the camera
- GPU surface-space dynamic raindrop and windshield-wiper advection (speed-coupled airflow shear, gravity, trail merging, refraction normals, and swept wiper clear masks)
- Ambient atmospheric motes (dust, embers, spores, fireflies)
- Pre-fractured Voronoi destruction and structural collapse chunks
- Dynamic debris settling, fade-out, and sleeping-body cleanup
- Interactive persistent trail render buffers (snow, mud, sand, water ripples)
- Wake-foam and splash emitters coupled to entity velocity
- Environmental scorch, frost, and splatter surface overlays
- Wind-driven foliage and cloth impulse reactions to nearby blasts
- Volumetric smoke-billow intersection and dissipation plumes
- Screen-edge status overlays (frost creep, impact vignette, damage flash)

## VFX Timing, Readability, and Performance Budgets

- Four-beat VFX timing cadence (buildup, burst, sustain, dissipation)
- Faction and hazard color-shape silhouette language (instant threat parsing)
- Value and luminance hierarchy separating gameplay telegraphs from ambient flair
- Colorblind-resilient shape and pattern coding on status effects
- Tight cutout-mesh particle geometry (overdraw discipline on transparent cards)
- Additive vs. alpha-blended vs. premultiplied VFX sorting hygiene
- Half-resolution and quarter-resolution particle buffers with bilateral upsampling
- Particle emitter and decal object pooling (zero-allocation spawn bursts)
- Per-effect LOD scaling (particle count, shader complexity, shadow casting)
- Camera-proximity particle fade-out (preventing full-screen fill-rate spikes)
- Visual noise capping in multi-ability combat (priority throttling and dimming)
