# Game Tooling

## Live Tuning

- Immediate-mode developer overlay panels (zero-overhead when closed, stripped in shipping builds)
- Schema- and reflection-driven parameter inspectors
- Live-tweak parameter scrubbers, sliders, and response-curve editors
- Typed runtime console variables (CVars) with bounds clamping and change hooks
- In-world and HUD click-to-annotate feedback pins (entity/widget identity, directional markup arrows, camera pose, rationale)
- Capture context and observation provenance (recording build or commit ID, scene, view or camera pose, entity or region, active preset or config, time base, and nearby inputs when available; mark unavailable fields unknown and separate observation, expectation, and proposed remedy from committed config exports)
- Bidirectional live-tweak export to diffable VCS config and preset files (keeping committed tuning parameters separate from build-bound observation annotations)
- Diff-against-baseline parameter export for targeted balance commits
- Changed-value marker with one-press reset (a sign beside each value that no longer has its default)
- Named preset A/B hot-swapping during active play sessions
- Hot-reload dirty-state conflict guards (preserving unsaved local tweaks across file reloads)

## Spatial Debug Views

- Immediate-mode world debug primitives (lines, boxes, spheres, arcs, depth-test, X-ray, TTL)
- Physics debug gizmos (colliders, contact manifolds, surface normals, velocity vectors, sleep state)
- Navigation and AI gizmos (NavMesh polygons, steering vectors, perception cones, path corridors)
- AI decision log / visual logger (records what each character noticed and chose, with the reason, to step through after the session)
- Camera, shadow-cascade, and culling-frustum visualizers
- Overdraw and shader-complexity heatmaps
- Mip-level and texel-density checkerboard overlays
- Render-pass and G-buffer channel isolation (albedo, normals, roughness, depth, motion vectors)
- NaN/Inf and invalid-normal pixel-highlight overlays
- Detached free-cam with player-input isolation

## Telemetry Console

- Frame-time sparklines and rolling budget-threshold bands
- CPU and GPU pass timeline bars (hierarchical scope flame bars)
- Rolling percentile frame-time and hitch counters (p95, p99, 1% lows)
- Draw-call, VRAM, per-frame heap-allocation, and live-entity gauges
- Autocompleting developer command console with argument validation
- Interactive scene-entity picker and live component inspector
- QA state-jump presets (level, checkpoint, loadout, scenario triggers)
- Pause, single-tick `+1` frame-step, and time-scale scrubbing controls
- Deterministic PRNG seed selector and scenario pinning
- State-snapshot save/restore bookmarks for rapid defect isolation
- Input replay vs. state replay vs. session replay (stores what the player pressed and runs the rules again, so the rules must repeat exactly vs. stores what the game world did and shows that vs. shows what one person saw, rebuilt from recorded page changes or pictures)
- Replay timeline scrubber with per-tick state-hash desync markers
- Input history display (a running on-screen list of the last inputs)

## Headless Verification Bridges

- Deterministic drive-and-capture CLI / IPC / script verification bridge
- Scripted input-and-camera verification scenarios with repeatable frame timing
- Headless offscreen frame and video capture for visual inspection
- Shader-compilation and GPU validation-layer error gates
- Blank, black-frame, and constant-color output liveness assertions
- NaN/Inf render-target integrity sweeps across post-process outputs
- Replay determinism equivalence vs. cross-commit compatibility (pinned-build state-hash checks catch non-determinism and unintended drift; cross-commit replay requires compatible initial state, time step, input stream, and schema, comparing declared invariants and reporting the earliest unexpected divergence when rules intentionally change)
- Automated soak frame-pacing and per-frame allocation-ceiling assertions
- Structured machine-readable verification artifact manifests
