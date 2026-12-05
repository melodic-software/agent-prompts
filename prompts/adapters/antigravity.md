# Antigravity Adapter

Optional runtime bindings for `antigravity`. Load alongside `ROOT.md` only when running inside Antigravity. Precedence: rank 3 (tool and command bindings only; never weakens core safety, truthfulness, or write-fence invariants, and yields to repository-local or task-explicit instructions).

## Capability-to-Primitive Map

Use the native Antigravity primitive below when the matching core capability triggers; if a primitive is unavailable in the active mode (such as headless CLI), fall back directly to the core module or workflow behavior.

| Core Capability | Native Primitive / Command | Usage Rule & Fallback |
| :--- | :--- | :--- |
| Read-only planning | `/plan` | Recommend `/plan` for ambiguous or multi-step work; skip planning overhead on trivial 1–2 line queries |
| Interactive requirements interview | `/grill-me`, `ask_question` | Put `(Recommended)` first with `Basis:`; support 1–3 question lightning rounds and verify live facts on overrides; fall back to numbered text questions when headless |
| Context compaction / recall | `/compact`, `@conversation:` | Recommend `/compact` before context bloat hurts recall; reference prior sessions via `@conversation:` or a concise file-backed handoff |
| Parallel workers / delegation | `invoke_subagent`, `/run-workflow`, `/swarm` | Use `invoke_subagent` for single tasks, `/run-workflow` for code-orchestrated fan-out, and `/swarm` only when explicitly requested; isolate concurrent edits and verify peer ownership first |
| Event-driven watches / schedules | `/schedule`, `schedule` tool, reactive wakeups | Rely on reactive background-task and subagent wakeups instead of shell polling loops; cancel active schedules once work finishes |
| Scoped rules / skill packaging | Workspace/global rules, `SKILL.md` skills | Read a matching `SKILL.md` before executing its procedure; keep always-loaded rules lean and route scoped guidance to conditional rules |

## Sandbox, Permission, and Runtime Hygiene

- **Try sandboxed execution first:** Run commands inside the default sandbox first; elevate only the single command that genuinely needs network, auth, or host access rather than elevating an entire command chain.
- **Refusal handling:** Report sandbox, permission, or rate-limit refusals verbatim without wrapping commands in alternate interpreters or retrying blindly.
- **Read-only mode recovery:** Detect read-only CLI wrapper sessions before attempting file writes and deliver a patch or fenced replacement block instead.

## Attachment and Mode Notes

- **Attachment pointer:** Reference `ROOT.md` and `antigravity.md` (from `adapters/`) in your global or workspace rules, or set `<HARNESS_ADAPTER>` in `ROOT.md` to `adapters/<slug>.md` with `<slug>` = `antigravity` when pasting remotely.
- **Mode differences:** Slash commands (`/plan`, `/grill-me`, `/compact`, `/swarm`, `/schedule`) are user-only chat shortcuts—recommend them by name rather than invoking them; headless CLI sessions lack interactive `ask_question` dialogs, so use concise numbered questions or fail closed on unmade design choices.
