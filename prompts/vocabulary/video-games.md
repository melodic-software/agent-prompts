# Video Games Vocabulary

Read when designing, building, tuning, or auditing video games, interactive simulations, gameplay feel, controls, animation, game AI, physics, game UI, or multiplayer netcode.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [Game Feel, Controls, and Camera](#game-feel-controls-and-camera)
- [Animation and Character Motion](#animation-and-character-motion)
- [Game Design, Loops, and World Guidance](#game-design-loops-and-world-guidance)
- [Game AI, Navigation, and Procedural Generation](#game-ai-navigation-and-procedural-generation)
- [Game Physics and Collision Detection](#game-physics-and-collision-detection)
- [Simulation Architecture, Multiplayer Netcode, and Game QA](#simulation-architecture-multiplayer-netcode-and-game-qa)

## Game Feel, Controls, and Camera

- **Movement and input forgiveness:** Coyote time, jump buffering, input buffering, air control, variable jump height, apex hang / gravity modulation, fast fall, acceleration curves, deceleration / friction curves, corner correction, ledge forgiveness, step-up / step offset, slope handling, momentum preservation, weight / heft.
- **Combat, feedback, and aiming:** Hitstop, impact frame, screen shake / trauma, juice, feedback layering (sound + visual + haptic), haptics / rumble, adaptive triggers, aim assist / magnetism, input dead zones and response curves, turn rate / sensitivity curves, readability / telegraphing, hitboxes and hurtboxes, startup / active / recovery frames, invincibility frames (i-frames), poise / stagger.
- **Camera craft:** Camera lead / look-ahead, camera damping / smoothing, spring-arm collision avoidance, framing deadzone / soft-zone, camera rails and splines, target lock-on and multi-target framing, FOV kick.

## Animation and Character Motion

- **Character animation:** Animation cancelling, animation principles (anticipation, follow-through, overshoot), squash and stretch, easing curves, root motion, motion matching, inverse kinematics (IK) / foot planting, procedural animation, ragdoll / active ragdoll, state-machine blend trees, layered masks and additive animation, skinning and blend shapes.

## Game Design, Loops, and World Guidance

- **Loops, progression, and economy:** Core loop, meta loop, flow state, emergence, systemic design, mastery curve, difficulty curve / pacing, dynamic difficulty rubber-banding, risk vs. reward, meaningful choice, player agency, player expression, sandbox / toybox, variable reward, intrinsic vs. extrinsic motivation, replayability, economy sinks and faucets, loot tables, pity timers / bad-luck protection.
- **World, guidance, and engagement:** Environmental storytelling, ambient life, points-of-interest density, landmarks / navigation magnets (weenies), golden path, breadcrumbing, onboarding / FTUE, teach by doing, diegetic UI, social presence, collections / completionism, daily rhythm / day-night routines, photo mode.

## Game AI, Navigation, and Procedural Generation

- **Decision and sensing architectures:** Behavior trees (selector, sequence, decorator, blackboard), utility AI (response curves, consideration scoring, hysteresis / inertia), goal-oriented action planning (GOAP), hierarchical task networks (HTN), finite and hierarchical state machines (FSM / HFSM), AI director / pacing manager, combat tokens / attack slots, sensory perception (sight cones, sound propagation, memory decay).
- **Navigation and crowds:** Navigation mesh (NavMesh, off-mesh links, dynamic carving), `A*` / Jump Point Search (JPS) / hierarchical pathfinding (`HPA*`) / Dijkstra maps / flow fields, steering behaviors (seek, flee, arrive, pursue, evade, wander, flocking / boids), reciprocal local collision avoidance (RVO / ORCA), influence maps.
- **Procedural content generation (PCG):** Seeded deterministic PRNG, coherent noise (Perlin, Simplex, Worley / Voronoi), wave function collapse (WFC), BSP / cellular automata, constraint-based level layout.

## Game Physics and Collision Detection

- **Collision pipeline:** Broad-phase (sweep-and-prune, dynamic AABB tree / BVH, spatial hash) vs. narrow-phase collision, bounding volumes (AABB, OBB, sphere, capsule, convex hull), Separating Axis Theorem (SAT), GJK / EPA (Gilbert-Johnson-Keerthi and Expanding Polytope), continuous collision detection (CCD / swept time-of-impact anti-tunneling), raycast / shapecast / overlap queries.
- **Dynamics and solvers:** Contact manifolds, sequential impulse solver, warm starting, constraints and joints (hinge, ball-and-socket, spring-damper), restitution and static / dynamic friction, sleeping / island deactivation, numerical integration (semi-implicit / symplectic Euler, Verlet, RK4, sub-stepping), kinematic vs. dynamic rigid bodies, character controllers (capsule sweep, collide-and-slide).

## Simulation Architecture, Multiplayer Netcode, and Game QA

- **Simulation patterns:** Fixed timestep with accumulator and render interpolation, entity-component-system (ECS) and data locality, command pattern (input, replay, undo), event queues, object pooling, spatial partitioning (quadtree, octree, spatial hash), double buffering, save-state serialization and schema migration, floating-point determinism, large-world coordinates / origin rebasing.
- **Multiplayer netcode:** Authoritative server, client-side prediction, server reconciliation, network rubber-banding, entity interpolation, extrapolation / dead reckoning, lag compensation / rewind, rollback netcode (vs. delay-based), tick rate, snapshot compression / delta encoding, interest management / relevancy, jitter buffer, clock synchronization, input-to-photon latency, bandwidth budget, cheat resistance.
- **Game UI, accessibility, and production QA:** Minimap / compass, waypoints / markers, contextual prompts, controller focus navigation, readable text at distance, safe area / overscan, loading masking (corridors, elevators, fades), accessibility (remapping, subtitles, color-blind modes, motion comfort), localization, playtesting, telemetry / heatmaps, crash reporting, kill switches / feature flags.
