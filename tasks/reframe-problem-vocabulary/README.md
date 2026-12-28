# Reframe Problem Vocabulary

Teach the exact expert domain vocabulary for what you are building, borrow high-leverage concepts from neighboring fields that solved the same structural problem, surface unmentioned blind spots, and rewrite your description using those sharper terms.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/reframe-problem-vocabulary/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack reframe skill](https://github.com/cursor/plugins/blob/main/pstack/skills/reframe/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | Target files, code, specification, or problem description to reframe |
| `TERM_COUNT` | `8-12` | Number of ranked domain terms to teach, e.g., `8-12` or `10` |
| `NEIGHBOR_FIELDS` | `2-3` | Number of neighboring disciplines that solved the same shape of problem |
| `OUTPUT_MODE` | `report-and-rewrite` | `report-and-rewrite` \| `report-only` |

## Execution Notes

- **Before writing a spec or PRD:** Run with defaults (`OUTPUT_MODE: report-and-rewrite`) against your rough notes or prototype code to upgrade vague requests into precise domain terminology before planning.
- **Terminology exploration only:** Set `OUTPUT_MODE: report-only` to study the terms, verified citations, and neighboring-field transfers without rewriting your description.
