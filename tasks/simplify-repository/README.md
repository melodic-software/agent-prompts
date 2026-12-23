# Simplify Repository

Run a structured, behavior-preserving simplification sweep across an entire repository (or a narrowed path, branch diff, or time window) in dependency-ordered, ecosystem-grouped waves—applying four cleanup lenses (`Reuse`, `Simplification`, `Efficiency`, `Altitude`) per group, resolving cross-group improvements in-run, and verifying all affected ecosystems.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/simplify-repository/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/simplify-repository/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `entire-repository` | `entire-repository` \| `branch-diff` \| `recent:<window>` \| `<path>` |
| `INCLUDE_DOCS` | `false` | `false` \| `true` |
| `VERIFY_LEVEL` | `standard` | `standard` \| `strict` \| `light` |
| `DELIVERY_MODE` | `ask-before-merge` | `ask-before-merge` \| `end-to-end` \| `ask-before-commit` \| `read-only` |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit `harnesses/<slug>.md` path or URL |

## Execution Notes

- **Whole-repository PR sweep (default):** Keep defaults (`SCOPE: entire-repository`, `DELIVERY_MODE: ask-before-merge`) to sweep the repo on an isolated branch and open a verified PR without auto-merging.
- **Stage locally without a branch or PR:** Set `DELIVERY_MODE: ask-before-commit`.
- **Safe read-only candidate audit:** Set `DELIVERY_MODE: read-only`.
- **Recent changes or current branch only:** Set `SCOPE: recent:48h` or `SCOPE: branch-diff`.
- **Include factual staleness pass on non-historical docs:** Set `INCLUDE_DOCS: true`.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) to bind native simplification commands, batch skills, and wave orchestration:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `run_workflow` / bounded `invoke_subagent` wave fan-out, fresh-context final-diff refutation subagent, `tidy-diff` fallback, `/goal` recommendation |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | `/code-tidying:batch-simplify` orchestrator, native bundled `/simplify` boundary and mutation guard, `EnterWorktree`, `TaskCreate`/`TaskUpdate` |
