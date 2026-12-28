# Rethink Project ("The Master Prompt")

Step back from accumulated AI-assisted patches and complexity: reread raw prompts and full transcripts with strong recency bias, recover true intent, compare bounded high-variance options, question big-picture decisions, simplify core abstractions, and empirically prove every claim.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/rethink-project/prompt.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/rethink-project/harnesses/<harness-slug>.md`
```

## Attribution

- **Author:** Gabriel (`@gabriel1`)
- **Date:** 2026-12-09
- **Source:** [x.com/gabriel1/status/2130749150522114306](https://x.com/gabriel1/status/2130749150522114306) (original post), [x.com/i/article/2130486839446556672](https://x.com/i/article/2130486839446556672) (article), [owengretzinger.com/master-prompt/SKILL.md](https://www.owengretzinger.com/master-prompt/SKILL.md) (packaged skill by Owen Gretzinger)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-project` | Target repository, codebase, document set, or deliverable |
| `OPTION_COUNT` | `5` | Positive integer; bounded number of distinct high-variance architectural options to compare |
| `OUTPUT_MODE` | `diagnose-then-apply` | `diagnose-then-apply` \| `diagnose-only` \| `apply` |
| `TIME_BUDGET` | `none` | Optional wall-clock limit, e.g., `30m`, reserving the final 10-15% to verify, clean up, and hand back cleanly |
| `MAX_ITERATIONS` | `3` | Bounded simplification and verification passes before stopping and reporting |
| `HARNESS_OVERLAY` | `auto` | `auto` \| `none` \| explicit overlay path or URL |

## Execution Notes

- **Final yes in the original:** The closing "yes" in [verbatim.md](verbatim.md) does not cover deletions, spending, or outside messages. It asks to confirm those separately.
- **Bounded Layer-1 default:** Use [prompt.md](prompt.md) by default for explicit stop criteria, bounded option analysis (`OPTION_COUNT`), and optional `TIME_BUDGET` / `MAX_ITERATIONS` caps without open-ended verification loops.
- **Untouched provenance:** [verbatim.md](verbatim.md) preserves the original third-party voice unchanged. When composed alongside `prompts/ROOT.md`, safety, truthfulness, and ask-first boundaries in `ROOT.md` remain at precedence rank 1.

## Harness Overlays

Load the matching overlay alongside [prompt.md](prompt.md) (or [verbatim.md](verbatim.md)) to bind cross-thread transcript discovery, fresh-context evaluation, and isolated rewrite safety:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `conversations` (`ConversationService`) transcript lookup, `invoke_subagent` / `run_workflow` cold-read critique, `/plan`, `/browser` |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Session recall & git/work-item transcript discovery, clean subagent cold-read critique, `EnterPlanMode` / `AskUserQuestion`, `EnterWorktree`, `/simplify` |
