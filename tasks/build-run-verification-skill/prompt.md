## Parameters

- `TARGET_SCOPE`: `current repository` (`current repository` or explicit application, service, or package path)
- `OUTPUT_FORMAT`: `repository verification guide + smoke script` (`repository verification guide + smoke script` | `verification guide only` | `smoke script only`)
- `MODE`: `create` (`create` | `maintain`)

## Prompt

Build or maintain a deterministic, cold-start end-to-end verification harness, Repo-Local Feature Map, and reusable run guide for `TARGET_SCOPE`, delivered according to `OUTPUT_FORMAT` and `MODE`. Document and automate only behavior directly observed during live execution; this limit also covers commands, flags, and troubleshooting notes.

- When `MODE` is `create`, discover the runtime archetype, verify live flows from a cold start, and author the artifacts that `OUTPUT_FORMAT` selects from scratch.
- When `MODE` is `maintain`, audit existing verification guides, Repo-Local Feature Map entries, and smoke scripts against live runtime behavior; update them strictly for intentional product, route, or interface drift, and never weaken assertions or edit Feature Map expectations to mask a genuine regression—report broken flows as defects instead.

### 1. Detect Project Archetype

Inspect project manifests, entry points, scripts, and runtime configuration in `TARGET_SCOPE` to find every interface it exposes. The table in step 4 lists the archetypes; a project may match more than one.

### 2. Cold-Start in an Isolated Environment

Start the application from a clean baseline so cached local developer state does not mask missing prerequisites:

1. Use an isolated temporary working/data directory and an ephemeral or dedicated test port when networking is involved.
2. Verify minimal prerequisites, environment variables, and build or dependency setup steps live.
3. Record the exact cold-start command and required environment inputs.

### 3. Deterministic Readiness Polling (Zero Blind Sleeps)

Replace arbitrary fixed-duration sleeps with explicit, bounded readiness checks that fail fast with captured stderr/logs on timeout. Use the readiness signal for the archetype in step 4.

### 4. Verify a Real End-to-End User-Facing Interaction

A passing build or unit-test suite is insufficient. Execute and assert at least one genuine end-to-end user interaction matching the archetype:

| Archetype | Ready when | Proof |
| :--- | :--- | :--- |
| CLI | the command completes | Real subcommand on fixture input: exit code, stdout/stderr, and generated artifact or state |
| HTTP/API server | health endpoint or TCP socket gives the expected response | Real request to the live ephemeral port: status, payload, and observable side effect |
| TUI | captured pseudo-terminal screen shows the prompt or initial view | Real keystrokes: captured frames show the expected state change |
| Browser web app | server responds and a page marker appears | Real user action in an automated browser: inspected screenshot, zero unexpected console errors, clean network responses |
| Desktop GUI | window, accessibility, or log signal appears | Real UI interaction: inspected capture and clean runtime logs |
| Library/SDK | the build or package import succeeds | Minimal external consumer script using the public API: asserted output |
| Interactive game / real-time simulation | scene-ready marker, tick counter (`tick > 0`), or debug-bridge signal | Seeded scripted input through the drive-and-capture bridge: non-blank, non-NaN frames, zero shader, GPU validation, or console errors, and the expected state transition. One path driven by real key, pointer, or touch events, because direct bridge calls do not test the controls. Renderer named; healthy frame pacing on a hardware renderer, or reported as not measured, because software rendering runs on the CPU |

### 5. Port-Scoped, Clean Teardown

Guarantee deterministic cleanup on both success and failure paths (using exit traps or `finally` blocks):

- Terminate the actual process listening on the ephemeral port or the isolated process group spawned for the run—avoid killing only a launcher wrapper PID (which orphans child servers) and avoid broad process-name kills that can terminate unrelated sessions.
- Confirm the bound port is released and remove temporary test directories or fixtures created during the run.

### 6. Codify Repo-Local Feature Map and Re-Verify from Cold Start

Write or refresh the deliverables matching `OUTPUT_FORMAT` and `MODE` in portable, OS-agnostic form following repository conventions:

1. **Verification guide:** detected archetype, prerequisites, cold-start command, explicit readiness marker and timeout, end-to-end interaction checks (including visual, console, network, and GPU/shader checks where applicable), clean teardown procedure, and an **Observed Gotchas** section containing solely pitfalls actually encountered and confirmed during this run (under `maintain`, also keep earlier entries unless this run shows they no longer apply).
2. **Repo-Local Feature Map** (written with the guide; omit under `smoke script only`): maintain a lightweight, harness-agnostic index plus one concise file per verified user-facing flow documenting flow goal, entry path, exact control schemes and interaction thresholds (keybindings, pointer/gamepad mappings, deadzones, viewport/timing bounds), stable selectors or CLI/IPC bridge commands, observable end-state and side-effect proof, and observed gotchas. Update entries strictly for intentional drift—never alter Feature Map expectations to mask a regression.
3. **Smoke script:** self-contained, deterministic script encoding cold start, readiness polling, end-to-end assertion, and guaranteed teardown.
4. **Final proof:** run the written smoke script (or documented procedure) once from a fresh cold start after all edits and report the observed result, exit status, verified interaction, and clean port/process teardown.
