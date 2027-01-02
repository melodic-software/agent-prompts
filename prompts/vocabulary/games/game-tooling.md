# Game Tooling

## Live Tuning

- Immediate-mode developer overlay panels (zero-overhead when closed, stripped in shipping builds)
- Schema- and reflection-driven parameter inspectors
- Live-tweak parameter scrubbers, sliders, and response-curve editors
- Typed runtime console variables / CVars with bounds clamping and change hooks
- Configuration scope vs. precedence (where a setting applies, such as one player or a whole save, vs. which source wins; show each value with its source)
- In-world and HUD click-to-annotate feedback pins (entity/widget identity, directional markup arrows, camera pose, rationale)
- Capture context and observation provenance (build, scene, pose, entity, preset, time base, inputs; mark missing fields unknown; separate observation, expectation, remedy from config)
- Bidirectional live-tweak export to diffable VCS config and preset files (keeping committed tuning parameters separate from build-bound observation annotations)
- Diff-against-baseline parameter export for targeted balance commits
- Changed-value marker with one-press reset (a sign beside each value that no longer has its default)
- Transform gizmo and axis constraint (handles that move, turn, or scale a thing along one chosen axis, so its other values cannot change by accident)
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
- Save state vs. saved game (everything the running game holds at one instant, to play on from there vs. the progress that a player keeps)
- Save state vs. test fixture vs. test scenario (the stored state vs. its use as the known start of a test vs. the steps that check something, which can begin from it)
- Input replay vs. state replay vs. session replay (re-runs deterministic rules from recorded inputs vs. plays recorded world states vs. rebuilds one user's view from page changes or images)
- Replay timeline scrubber with per-tick state-hash desync markers
- Input history display (a running on-screen list of the last inputs)

## Headless Verification Bridges

- Deterministic drive-and-capture CLI / IPC / script verification bridge
- Scripted input-and-camera verification scenarios with repeatable frame timing
- Headless vs. off-screen rendering (runs without a window, in some engines with no picture at all, vs. draws unseen, so the picture can be saved)
- Headless offscreen frame and video capture for visual inspection
- Shader-compilation and GPU validation-layer error gates
- Blank, black-frame, and constant-color output liveness assertions
- NaN/Inf render-target integrity sweeps across post-process outputs
- Replay determinism equivalence vs. cross-commit compatibility (pinned-build hash checks for drift vs. compatible state, step, input, and schema first, then invariant checks to earliest divergence)
- Automated soak frame-pacing and per-frame allocation-ceiling assertions
- Structured machine-readable verification artifact manifests
