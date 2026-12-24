# Sharpen Prompt

Make a task prompt deeper rather than bigger by surfacing expert practices, rawer primary inputs, concrete methods and tools, and external verification criteria before rewriting the prompt—without executing the underlying task.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/sharpen-prompt/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack sharpen skill](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `DRAFT_PROMPT` | `<paste draft task prompt>` | Raw task description or draft prompt to deepen |
| `PROTOTYPE_EXPERIMENTS` | `yes` | `yes` \| `no` |

## Execution Notes

- **Before a high-stakes task:** Run on your rough brief first; copy the rewritten prompt into a fresh session so execution starts from expert raw material and external proof criteria rather than shallow framing.
- **Keep scope tight:** This prompt rewrites the brief without performing the underlying task or expanding scope into unrelated features.
