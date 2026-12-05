# Claude Code Adapter

Optional runtime bindings for `claude-code`. Load alongside `ROOT.md` only when running inside Claude Code. Precedence: rank 3 (tool and command bindings only; never weakens core safety, truthfulness, or write-fence invariants, and yields to repository-local or task-explicit instructions).

## Capability-to-Primitive Map

Use the native Claude Code primitive below when the matching core capability triggers; if a primitive is unavailable in the active mode (such as non-interactive `-p` runs), fall back directly to the core module or workflow behavior.

| Core Capability | Native Primitive / Command | Usage Rule & Fallback |
| :--- | :--- | :--- |
| Read-only planning | `/plan`, `EnterPlanMode` | Enter read-only planning for ambiguous or multi-step design work; skip planning overhead on trivial 1–2 line queries |
| Interactive requirements interview | `AskUserQuestion` | Put `(Recommended)` first with `Basis:`; support 1–3 question rounds and verify live facts on overrides; fall back to numbered text questions when non-interactive |
| Context compaction / handoff | `/compact`, `/clear` with handoff note | Compact before context bloat hurts recall; persist settled decisions, file paths, and check results in a concise handoff before clearing |
| Parallel workers / workspace isolation | Subagents, `--worktree` (`EnterWorktree` / `ExitWorktree`) | Isolate concurrent edits in dedicated worktrees; inspect active peer sessions and branches before starting |
| Lifecycle hooks / async tasks | Claude Code hooks, background tasks | Prefer deterministic hooks and background completion notifications over shell polling loops; tear down watchers when finished |
| Scoped rules, skills & evals | `CLAUDE.md`, `.claude/rules/*.md`, `SKILL.md`, eval runner (`evals/`, `case.yaml`, `prompt.md`) | Keep root `CLAUDE.md` lean under 200 lines; route scoped guidance to `.claude/rules/*.md` or skills; triage eval failures before editing prompts |

## Sandbox, Permission, and Runtime Hygiene

- **Respect permission and deny floors:** Operate within the active permission mode; keep deny rules intact and avoid wrapping commands in helper scripts or subshells to change what permission checks inspect.
- **Refusal handling:** Report permission, sandbox, or rate-limit refusals verbatim without bypassing checks or retrying blindly.
- **Read-only mode recovery:** Detect read-only session wrappers before attempting file writes and deliver a patch or fenced replacement block instead.

## Attachment and Mode Notes

- **Attachment pointer:** Reference `ROOT.md` and `claude-code.md` (from `adapters/`) in `CLAUDE.md` or `.claude/rules/*.md`, or set `<HARNESS_ADAPTER>` in `ROOT.md` to `adapters/<slug>.md` with `<slug>` = `claude-code` when pasting remotely.
- **Mode differences:** Interactive `AskUserQuestion` and `EnterPlanMode` apply in interactive sessions; in headless (`-p`) or unattended runs, fail closed on unmade design choices and report structured verification proof.
