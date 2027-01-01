# Select Domain Vocabulary

Walk the three-hop domain vocabulary tree for a repository or project brief, filter slices Macro → Micro by scope and cross-domain `Related` links, and deliver a minimal ranked bundle (or disjoint multi-agent packages) with raw URLs and a comma-separated slug list to paste into **Search** on the Agent Prompts page.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Prompts base: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/select-domain-vocabulary/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `PROJECT_BRIEF` | `current-repository` | Target repository, file/path list, architecture doc, or pasted project brief |
| `DOMAINS` | `auto` | `auto` or comma-separated domain folder slugs such as `design, ux` or `games, graphics, audio` |
| `SCOPE_CONSTRAINTS` | `none` | `none` or explicit platform, stack, genre, or exclusion constraints such as `2D web, no XR` |
| `MODE` | `single-session` | `single-session` \| `multi-agent-packages` |
| `MAX_SLICES_PER_PACKAGE` | `6` | Positive integer; maximum vocabulary slices per selected package |
| `OUTPUT_MODE` | `read-only` | `read-only` |

## Execution Notes

- **Single-session context budget (`MODE: single-session`):** Use defaults to pick the highest-leverage `<= 6` vocabulary slices for one agent session, returning exact raw URLs and a single comma-separated slug list to paste into **Search** on the Agent Prompts page.
- **Multi-agent specialist split (`MODE: multi-agent-packages`):** Partition a cross-disciplinary project (e.g., game engine + rendering + UI + netcode) into disjoint role-scoped packages so each worker loads only the slices its role owns without blowing context budgets.
- **Tight platform or genre filtering:** Set `SCOPE_CONSTRAINTS` (for example, `2D pixel-art single-player, no 3D/XR/multiplayer`) to prune out-of-scope slices aggressively and surface any plausible exclusions in the near-miss log.
