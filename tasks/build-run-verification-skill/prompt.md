## Parameters

- `TARGET_SCOPE`: `current repository` (`current repository` or explicit application, service, or package path)
- `OUTPUT_FORMAT`: `repository verification guide + smoke script` (`repository verification guide + smoke script` | `verification guide only` | `smoke script only`)
- `MODE`: `create` (`create` | `maintain`)

## Prompt

Build or maintain a deterministic, cold-start end-to-end verification harness, Repo-Local Feature Map, and reusable run guide for `TARGET_SCOPE`, delivered according to `OUTPUT_FORMAT` and `MODE`. Document and automate only behavior directly observed during live execution—avoid guessed commands, unverified flags, or speculative troubleshooting notes.

- When `MODE` is `create`, discover the runtime archetype, verify live flows from a cold start, and author the verification guide, Repo-Local Feature Map, and smoke script from scratch.
- When `MODE` is `maintain`, audit existing verification guides, Repo-Local Feature Map entries, and smoke scripts against live runtime behavior; update them strictly for intentional product, route, or interface drift, and never weaken assertions or edit Feature Map expectations to mask a genuine regression—report broken flows as defects instead.

### 1. Detect Project Archetype

Inspect project manifests, entry points, scripts, and runtime configuration in `TARGET_SCOPE` to classify the application across the seven universal archetypes (or a hybrid combination when multiple interfaces exist):

- **CLI:** command-line binary, executable script, or subcommand runner
- **HTTP/API server:** network service exposing HTTP, RPC, or WebSocket endpoints
- **TUI:** interactive terminal user interface driven by keystrokes and screen redraws
- **Browser web app:** client-rendered or full-stack web application served over HTTP
- **Desktop GUI:** native or cross-platform graphical desktop window application
- **Library/SDK:** importable package verified through a minimal external consumer harness
- **Interactive game / real-time simulation:** canvas, WebGL/WebGPU, native graphics, or fixed-tick real-time simulation loop (detect rendering surface, fixed-timestep entry, and debug or drive-and-capture bridge)

### 2. Cold-Start in an Isolated Environment

Start the application from a clean baseline so cached local developer state does not mask missing prerequisites:

1. Use an isolated temporary working/data directory and an ephemeral or dedicated test port when networking is involved.
2. Verify minimal prerequisites, environment variables, and build or dependency setup steps live.
3. Record the exact cold-start command and required environment inputs.

### 3. Deterministic Readiness Polling (Zero Blind Sleeps)

Replace arbitrary fixed-duration sleeps with explicit, bounded readiness checks that fail fast with captured stderr/logs on timeout:

- **HTTP/API or Browser web app:** poll a concrete health endpoint or listening TCP socket until the expected HTTP status or response marker appears.
- **TUI:** launch in a pseudo-terminal or terminal multiplexer session and poll captured screen output for the ready prompt or initial view marker.
- **CLI or Library/SDK:** assert deterministic completion, exit status, and expected output contract directly.
- **Desktop GUI:** poll for the application window or accessibility/log readiness signal.
- **Interactive game / real-time simulation:** poll an explicit scene-ready marker, simulation tick counter (`tick > 0`), or headless debug-bridge readiness signal until the initial scene renders cleanly.

### 4. Verify a Real End-to-End User-Facing Interaction

A passing build or unit-test suite is insufficient. Execute and assert at least one genuine end-to-end user interaction matching the archetype:

- **CLI:** invoke a real subcommand against representative fixture input; verify exit code, stdout/stderr, and generated artifact or state.
- **HTTP/API server:** send real request(s) to the live ephemeral port; verify status code, response payload, and observable side effect.
- **TUI:** send real keystrokes through the interactive terminal session; capture rendered frames confirming the expected state change.
- **Browser web app:** open the live URL in an automated browser, trigger a real interactive user action, capture a visual screenshot for inspection, and verify zero unexpected console errors and clean network responses.
- **Desktop GUI:** trigger a real UI interaction, capture visual state or screenshot for inspection, and verify clean runtime logs.
- **Library/SDK:** execute a standalone minimal consumer script importing the built public API and asserting end-to-end output.
- **Interactive game / real-time simulation:** drive a seeded deterministic scripted input sequence through the drive-and-capture bridge (or input harness), capture headless viewport frame(s) or recording, and verify zero shader compilation, GPU validation, or console errors, a non-blank and non-NaN rendered frame, expected state transition, and frame-pacing health.

### 5. Port-Scoped, Clean Teardown

Guarantee deterministic cleanup on both success and failure paths (using exit traps or `finally` blocks):

- Terminate the actual process listening on the ephemeral port or the isolated process group spawned for the run—avoid killing only a launcher wrapper PID (which orphans child servers) and avoid broad process-name kills that can terminate unrelated sessions.
- Confirm the bound port is released and remove temporary test directories or fixtures created during the run.

### 6. Codify Repo-Local Feature Map and Re-Verify from Cold Start

Write or refresh the deliverables matching `OUTPUT_FORMAT` and `MODE` in portable, OS-agnostic form following repository conventions:

1. **Verification guide:** detected archetype, prerequisites, cold-start command, explicit readiness marker and timeout, end-to-end interaction checks (including visual, console, network, and GPU/shader checks where applicable), clean teardown procedure, and an **Observed Gotchas** section containing solely pitfalls actually encountered and confirmed during this run.
2. **Repo-Local Feature Map:** maintain a lightweight, harness-agnostic index plus one concise file per verified user-facing flow documenting flow goal, entry path, exact control schemes and interaction thresholds (keybindings, pointer/gamepad mappings, deadzones, viewport/timing bounds), stable selectors or CLI/IPC bridge commands, observable end-state and side-effect proof, and observed gotchas. Update entries strictly for intentional drift—never alter Feature Map expectations to mask a regression.
3. **Smoke script:** self-contained, deterministic script encoding cold start, readiness polling, end-to-end assertion, and guaranteed teardown.
4. **Final proof:** run the written smoke script (or documented procedure) once from a fresh cold start after all edits and report the observed result, exit status, verified interaction, and clean port/process teardown.
