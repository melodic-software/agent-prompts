# `<Harness Display Name>` Adapter

Optional runtime bindings for `<slug>`. Load alongside `ROOT.md` only when running inside this harness. Precedence: rank 3 (tool and command bindings only; never weakens core safety, truthfulness, or write-fence invariants, and yields to repository-local or task-explicit instructions).

## Capability-to-Primitive Map

Use the native primitive below when the matching core capability triggers; if a primitive is unavailable in the active mode (such as headless CLI or web chat), fall back directly to the core module or workflow behavior.

| Core Capability | Native Primitive / Command | Usage Rule & Fallback |
| :--- | :--- | :--- |
| Read-only planning | `<native-plan-trigger>` | Use for ambiguous or multi-step work; skip for trivial 1–2 line questions |
| Interactive requirements interview | `<native-interview-or-question-tool>` | Put the `(Recommended)` option first with `Basis:`; fall back to concise numbered questions |
| Context compaction / handoff | `<native-compact-command>` | Compact before context bloat hurts recall; keep settled decisions in a short handoff |
| Parallel workers / workspace isolation | `<native-subagent-or-worktree-tool>` | Isolate concurrent edits in separate working copies; verify peer ownership before spawning |
| Event-driven watches / schedules | `<native-async-or-schedule-tool>` | Prefer reactive wakeup notifications over shell polling; tear down watchers when done |
| Scoped rules / skill packaging | `<native-rule-or-skill-surface>` | Keep always-loaded root files lean; route scoped rules to path- or invocation-loaded files |

## Sandbox, Permission, and Runtime Hygiene

- **Least-privileged execution:** Start in the default sandboxed or read-only mode; elevate only the single command that genuinely requires broader access.
- **Refusal handling:** Report harness-specific permission, rate-limit, or sandbox refusals verbatim without wrapping commands or retrying blindly.
- **Read-only mode recovery:** Detect read-only session wrappers before attempting writes and deliver a patch or fenced replacement block instead.

## Attachment and Mode Notes

- **Attachment pointer:** Show the minimal 1–2 line snippet that mounts `ROOT.md` and `adapters/<slug>.md` in this harness's instruction surface.
- **Mode differences:** List only concrete IDE vs. CLI vs. cloud differences that would otherwise cause agent mistakes.
