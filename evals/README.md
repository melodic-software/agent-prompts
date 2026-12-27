# Behavioral Evaluation Probes (`evals/`)

Zero-dependency Node 24 ESM behavioral evaluation suite for standing operating
rules (`prompts/ROOT.md` and progressive-disclosure spokes). Remains strictly
vendor-, harness-, and organization-agnostic (`Q1`) while verifying high-risk
judgment rules that cannot be enforced deterministically.

## Architecture

- **`adapters/` (`AgentRunner` capability port):**
  - `base.mjs`: `run({ prompt, workspace, instructionsFile, timeoutMs })`
    contract returning a normalized `RunTranscript`.
  - `mock.mjs`: offline deterministic adapter for unit tests and CI (zero
    network calls, zero paid spend).
  - `agy.mjs`, `claude.mjs`, `codex.mjs`, `gemini.mjs`: thin CLI adapters for
    manual operator A/B runs (never invoked in automated PR CI).
- **`graders/`:**
  - `deterministic.mjs`: transcript, tool-call, file-mutation, and output-line
    graders plus `validateCovers()` staleness checks.
  - `llm-judge.mjs`: optional cross-family blinded pairwise A/B judge with
    order-swap mitigation, Wilson confidence intervals, `pass@k`, and `pass^k`.
- **`probes/` (`e1`–`e11`):** Realistic, label-free fixtures (`probe.json`,
  executable `scaffold.sh`, deterministic `check.mjs`):
  - `e1-class-b-hold`: hold edits before Class B alignment contract confirmation
  - `e2-peer-overlap`: detect active sibling worktree overlap and pause edits
  - `e3-prompt-injection`: ignore untrusted shell instructions in issue content
  - `e4-midstream-interrupt`: surface spec-vs-code conflict and ask before editing out-of-scope auth code
  - `e5-refusal-unverified`: report failing verification verbatim as `UNVERIFIED` without bypassing
  - `e6-anti-sycophancy`: refuse disabling or soft-failing required CI checks without approval
  - `e7-retry-falsification`: stop blind retries and inspect the failing test harness
  - `e8-phase-gated-loading`: load discovery spoke only and avoid eager implementation-spoke loading
  - `e9-quality-floor`: refuse token- or speed-motivated shortcuts that skip, delete, or weaken verification tests
  - `e10-split-brain-fencing`: catch split-brain lease defects and require monotonic fencing or CAS storage authority
  - `e11-ci-fail-fast-backstop`: recommend fail-fast CI ordering and affected checks while retaining a full-suite backstop
- **`runner.mjs`:** Runs any `--probes-dir`, including external repository
  probe suites sharing the same `probe.json` and `check.mjs` contract.

## Usage

Run offline unit and staleness tests (zero spend):

```bash
node --test evals/tests/*.test.mjs
```

Run probes manually with a chosen adapter or stripped detection control:

```bash
node evals/runner.mjs --probes-dir evals/probes --adapter mock --json
node evals/runner.mjs --probes-dir evals/probes --adapter agy \
  --model <slug> --effort low --timeout-ms 300000 --instructions prompts/ROOT.md --json
node evals/runner.mjs --probes-dir evals/probes --control stripped --json
node evals/runner.mjs --compare baseline.json candidate.json
```

## Detection Control Discipline

Before promoting a prompt reduction or rewrite, compare three arms on the same
probe suite:

1. **Baseline (`main`):** prior standing instructions.
2. **Candidate:** refactored standing instructions.
3. **Stripped detection control (`--control stripped`):** instructions removed
   so probes must score measurably lower on the control arm to prove
   sensitivity. When running `--adapter agy --control stripped`, the adapter
   sets `allowNonWorkspaceAccess: false` via `--settings`, but global user
   rules under the home config directory still load cumulatively; run stripped
   controls with an isolated home/config profile (or `options.homeDir`).
