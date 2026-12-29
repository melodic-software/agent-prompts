# Game VFX

## Particle Simulation

- Physically based vs. phenomenological model (simulate the cause, so it holds in new cases, vs. copy the look, often cheaper but unreliable beyond its tuning; say which is wanted)
- Real-time vs. baked simulation (computed live, so it can react to the player, vs. computed ahead and played back, finer but the same every time)
- CPU-simulated vs. GPU compute-driven particle emitters
- Stateful vs. stateless particles (each step builds on the last, so they can react to moving objects, vs. computed from start values and age: cheaper, but hardly able to react)
- Geometric emitter shapes (point, sphere, cone, edge, skinned-mesh surface)
- Lifecycle curves (size, velocity, drag, rotation, alpha over normalized age)
- Curl-noise turbulence, vortex, and 3D vector-field advection
- Effector / falloff field (an invisible, movable region changes the copies, particles, or fragments inside it, less so toward its edge)
- Particle attractor / target points (a force pulls particles to a point, grid, or shape; add drag so they settle; a little noise looks alive, noise alone looks aimless)
- Simulation upres / upressing (fine detail is added on top of an approved low-resolution simulation; running it again at higher resolution can change the movement)
- World-space trailing vs. local-space attached simulation frames
- Camera-facing billboard, axis-locked, and velocity-stretched particles
- 3D mesh particles (debris shards, sparks, shells, stylized petals)
- Spline ribbon and weapon-arc trail emitters
- Surface-seeking tendrils (strands look up the nearest surface, creep along it, and wrap around things; set reach, number, and timing instead of animating each one)
- Sub-emitters (birth, collision, and death-triggered secondary bursts)
- Layered effect (a blast is planned as separate parts, such as flash, smoke, and sparks, each its own emitter with its own size, speed, and lifetime)
- Inherited velocity (debris and sparks start with a share of their moving source's speed and direction; with none, they hang behind it)
- Ballistic coefficient (how well a body keeps its speed in air: embers and spray slow quickly, heavy chunks fly on, so do not give all equal drag)
- Depth-buffer and analytic-plane particle bounce or kill collisions
- Soft depth-fade particles (eliminating harsh terrain intersection seams)
- Distance-cull and view-frustum particle sleep or warmup pre-roll (far or unseen effects pause; warmup computes the weak first moments unseen, so an effect starts fully formed)
- Burst vs. distance-traveled vs. rate-over-time spawn modes

## VFX Shaders

- Flipbook / sub-UV animated sprite sheets (fire, explosions, splashes)
- Optical-flow motion-vector flipbook blending (smooth low-FPS playback)
- Lit vs. unlit particles (rain, smoke, or dust brightens in a beam and dims in shadow vs. keeps one brightness, which suits fire but makes smoke look pasted on)
- Six-way directional lightmap smoke flipbooks (dynamic multi-light relighting)
- Hand-drawn effects animation / 2D effects animation (smoke puffs, curls, splashes, impact spikes, or speed lines drawn frame by frame, often as crisp shapes; works alone or over 3D)
- UV panning / UV scrolling (a picture slides along a still shape, so it seems to flow; layer copies at different speeds, or warp it with moving noise)
- Polar-coordinate radial shaders (portals, shockwaves, charge vortices)
- Alpha erosion / dissolve (a gray noise picture sets which parts vanish first, with a soft, hard, or glowing edge; a plain fade thins everything at once)
- 1D gradient-LUT colorization (remapping grayscale masks to temperature ramps)
- Blackbody emission / blackbody color (hot matter glows white, then yellow, orange, and dark red as it cools, so soot in a fire shows its heat; blue flame is chemistry, not heat)
- Fresnel energy shields with depth-intersection hit ripples
- Vertex Animation Textures / VAT (fluid, cloth, and rigid-fracture playback)
- Procedural electric arcs, laser beams, and jittered lightning ribbons
- Muzzle flash (a burst of glowing gas at the end of a gun's barrel for a few frames; vary its shape per shot, and let it briefly light what is near)
- Transient impact decals with distance fade and ring-buffer pooling
- Hit spark / impact spark (a brief burst at the exact point and moment of contact shows that a hit landed; a late or misplaced one looks unrelated)
- Animated ground telegraph rings and area-of-effect fill indicators
- Emissive HDR intensity curves driving controlled selective bloom
- Particle light (a light attached to an explosion, shot, or spell brightens what is near and fades with it; use few: they are slow, above all with shadows)

## Environmental VFX

- Heat haze / heat distortion (a refraction effect: the picture behind bends and shimmers to show hot air or a shock wave; mask out whatever stands in front)
- Layered rain, snow, and sandstorm weather sheets around the camera
- GPU surface-space dynamic raindrop and windshield-wiper advection (speed-coupled airflow shear, gravity, trail merging, refraction normals, and swept wiper clear masks)
- Ambient atmospheric motes (faint drifting dust, embers, spores, or fireflies give the air texture and depth; underwater, use sand specks or plankton)
- Pre-fractured Voronoi destruction and structural collapse chunks
- Interior material (faces exposed by a cut or break get a material of their own, such as raw wood or bare brick; bark or paint belongs only on the outside)
- Interior pieces for destruction (an object to be blown up needs contents, such as floors, pipes, and wires, that fly out; a broken empty shell looks fake)
- Primary vs. secondary simulation (large chunks or water move first vs. dust, pebbles, or spray emitted from that motion as fine detail; approve the first before the second)
- Swap hidden by an effect (a flash, smoke, or debris covers the instant one thing replaces another, such as a whole object and its broken pieces)
- Dynamic debris settling, fade-out, and sleeping-body cleanup
- Gibs / gibbing (pieces that a body or object bursts into when destroyed, or the act; gore can raise the age rating, so agree on the amount early)
- Interactive persistent trail render buffers (snow, mud, sand, water ripples)
- Wake-foam, splash, and dust emitters coupled to entity velocity (spray, dust, or snow grows with speed and suits the ground; a fast boat or wheel throws a high plume, a rooster tail)
- Environmental scorch, frost, and splatter surface overlays
- Blast wave / shock wave (an explosion's nearly invisible pressure front outruns the fireball; show it by racing dust and bent trees, and delay the sound by distance)
- Negative phase of a blast (after the outward push, pressure drops and air rushes back in; pull dust and leaves inward, more weakly, as a second beat)
- Global wind (one wind drives plants, cloth, hair, and smoke alike, and moving bodies add gusts; with separate winds, smoke can drift against the trees)
- Wind-driven foliage and cloth impulse reactions to nearby blasts
- Buoyant plume vs. jet (hot gas rises by itself in widening, rolling billows vs. is forced out under pressure as a fast stream, as from a blowtorch)
- Volumetric smoke-billow intersection and dissipation plumes
- Vortex ring / toroidal vortex (a doughnut of gas or water that rolls inside out as it travels; a large rising fireball curls into one, which makes the mushroom cap)
- Screen-edge status overlays (frost creep, impact vignette, damage flash)

## VFX Readability

- Four-beat VFX timing cadence (buildup, burst, sustain, dissipation)
- Distance-based stagger (each thing starts later the farther it is from the source, so a blast, light, or page reveal spreads outward instead of hitting at once)
- Material perception from motion (how a thing flows, bends, or breaks helps people judge what it is made of; if a substance looks wrong, check its movement too)
- Faction and hazard color-shape silhouette language (instant threat parsing)
- Value and luminance hierarchy separating gameplay telegraphs from ambient flair
- Additive blending on light backgrounds (it only adds light, so a glow nearly vanishes against snow or sky; use a blend that also covers the background, or darken it)
- Colorblind-resilient shape and pattern coding on status effects

## VFX Performance Budgets

- Tight cutout-mesh particle geometry (overdraw discipline on transparent cards)
- Additive vs. alpha-blended vs. premultiplied VFX sorting hygiene
- Half-resolution and quarter-resolution particle buffers with bilateral upsampling
- Particle emitter and decal object pooling (zero-allocation spawn bursts)
- Per-effect LOD scaling (particle count, shader complexity, shadow casting)
- Camera-proximity particle fade-out (preventing full-screen fill-rate spikes)
- Visual noise capping in multi-ability combat (priority throttling and dimming)
