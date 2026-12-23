# Rethink Project ("The Master Prompt")

Step back from accumulated AI-assisted patches and complexity: reread raw prompts and full transcripts with strong recency bias, recover true intent, exhaustively explore high-variance options, question big-picture decisions, ruthlessly simplify core abstractions, and empirically prove every claim.

## Quick Use

Paste into any web- or shell-capable agent (or open [verbatim.md](verbatim.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/rethink-project/verbatim.md
- Optional harness overlay: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/rethink-project/harnesses/<harness-slug>.md`

Stop when the seven items in section 9 are delivered, the simplifications are verified, and open questions are listed.
```

## Attribution

- **Author:** Gabriel (`@gabriel1`)
- **Date:** 2026-12-09
- **Source:** [x.com/gabriel1/status/2130749150522114306](https://x.com/gabriel1/status/2130749150522114306) (original post), [x.com/i/article/2130486839446556672](https://x.com/i/article/2130486839446556672) (article), [owengretzinger.com/master-prompt/SKILL.md](https://www.owengretzinger.com/master-prompt/SKILL.md) (packaged skill by Owen Gretzinger)
- **Mode:** Strictly verbatim ([verbatim.md](verbatim.md)) — already harness-, vendor-, and domain-agnostic; kept untouched to preserve its original voice and reasoning style.

## Execution Notes

- **Precedence with operating rules:** When composed alongside `prompts/ROOT.md`, safety, truthfulness, and ask-first boundaries in `ROOT.md` remain at precedence rank 1 and supersede the verbatim prompt's aggressive rewrite or autonomous-execution language; use [verbatim.md](verbatim.md) standalone when you want its unmodified posture.
- **Bound effort and stop conditions on frontier models:** Because untouched [verbatim.md](verbatim.md) retains legacy emphatic phrasing and open-ended verification loops, keep the stop line in Quick Use (add a time or turn budget if you have one) and tune the runtime's reasoning-effort setting rather than letting runs loop unboundedly.

## Harness Overlays

Load the matching overlay alongside [verbatim.md](verbatim.md) to bind cross-thread transcript discovery, fresh-context evaluation, and isolated rewrite safety:

| Harness | Overlay | Native Capabilities Bound |
| :--- | :--- | :--- |
| Antigravity | [harnesses/antigravity.md](harnesses/antigravity.md) | `conversations` (`ConversationService`) transcript lookup, `invoke_subagent` / `run_workflow` cold-read critique, `/plan`, `/browser` |
| Claude Code | [harnesses/claude-code.md](harnesses/claude-code.md) | Session recall & git/work-item transcript discovery, clean subagent cold-read critique, `EnterPlanMode` / `AskUserQuestion`, `EnterWorktree`, `/simplify` |
