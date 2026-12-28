# Polish Technical Writing

Edit or review engineering documentation, RFCs, READMEs, PR descriptions, and commit messages using layered Diátaxis structure, developer-style clarity, sentence-load limits, Global English disambiguation, an anti-AI-slop pass, and live repository verification.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/polish-technical-writing/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack technical-writing skill](https://github.com/cursor/plugins/blob/main/pstack/skills/technical-writing/SKILL.md) and [unslop skill](https://github.com/cursor/plugins/blob/main/pstack/skills/unslop/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-diff-or-named-docs` | `current-diff-or-named-docs` or explicit file/directory list |
| `DOC_MODE` | `auto-detect` | `auto-detect` \| `tutorial` \| `how-to` \| `reference` \| `explanation` \| `pr-or-commit` |
| `OUTPUT_MODE` | `apply` | `apply` \| `read-only` |

## Execution Notes

- **Scope boundary:** Use this task for engineering docs, RFCs, READMEs, runbooks, PR descriptions, and commit messages. For product UI strings and customer-facing copy, use [tighten-copywriting](../tighten-copywriting/README.md). For a session-wide response-style override, use [apply-simplified-technical-english](../apply-simplified-technical-english/README.md).
- **PR descriptions and commit messages:** Set `DOC_MODE: pr-or-commit` to skip Diátaxis mode splitting while keeping developer-style clarity, Global English disambiguation, anti-AI-slop cleanup, briefings that say what changed, why, and how it was checked, and live path and count verification.
- **Review without editing:** Set `OUTPUT_MODE: read-only` to get concrete line-level rewrites, Diátaxis split advice, and stale path or count findings before changing tracked docs.
