# Interrogate Change

Pit parallel isolated adversaries against a branch diff, commit, PR, or design so only failures proven by an independently rerun command survive—reporting verified findings read-only without applying fixes.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/interrogate-change/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/interrogate-change/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack `interrogate` skill](https://github.com/cursor/plugins/blob/main/pstack/skills/interrogate/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_CHANGE` | `current-branch-diff` | `current-branch-diff`, commit SHA, PR number, or explicit diff/design scope |
| `ADVERSARY_COUNT` | `2-3` | Positive integer or small range of parallel independent adversaries |
| `OUTPUT_MODE` | `read-only` | `read-only` (report verified findings only; never apply fixes) |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Execution Notes

- **Union over winner-takes-all:** Independent adversaries surface complementary failure modes; keep every verified finding across all adversaries (merging only shared root causes) instead of picking one adversary's list.
- **Executable proof floor:** Drop every unrun claim (style, naming, structure, or hypothetical future risks) and report `no verified findings` honestly when no rerun breaks the restated intent.
- **Untrusted PRs:** Never run untrusted PR code near privileged credentials or publishing tokens; isolate execution without secrets or mark runtime checks `UNVERIFIED`.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind isolated parallel worktrees, uncommitted diff propagation, and cleanup:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` branch clones (avoiding `/swarm` cross-talk), uncommitted diff copying, clean-clone verification and `workflow-self-*` cleanup |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Parallel `Agent` subagents in isolated `EnterWorktree`/`git worktree` checkouts, uncommitted diff propagation, independent rerun and cleanup |
| Cursor | [harnesses/cursor.md](harnesses/cursor.md) | Isolated worktrees or background agent sessions per adversary, uncommitted diff propagation, independent rerun and worktree cleanup |
