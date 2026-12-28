# Audit Blast Radius

Find what a change could break beyond the immediate diff before it ships, locate the single fact the change's safety depends on, and prove that fact by running real code instead of relying on a writeup.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-blast-radius/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack blast-radius skill](https://github.com/cursor/plugins/blob/main/pstack/skills/blast-radius/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_CHANGE` | `current-branch-diff` | `current-branch-diff`, commit SHA, PR number, or explicit file/diff scope |
| `PROOF_FLOOR` | `run-real-code` | `run-real-code` \| `repro-in-app` \| `line-trace-only` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `add-regression-test` |

## Execution Notes

- **Companion skills in the original:** [verbatim.md](verbatim.md) names `how`, `why`, `arena`, and `unslop`, skills of its source plugin. Without that plugin, use [prompt.md](prompt.md).
- **Pre-merge gut check:** Run with defaults (`TARGET_CHANGE: current-branch-diff`, `PROOF_FLOOR: run-real-code`, `OUTPUT_MODE: read-only`) on any small-looking diff that touches shared caches, wire formats, lifecycle hooks, or transitive consumers.
- **Lock the proof in tests:** Set `OUTPUT_MODE: add-regression-test` when you want the cheapest executable repro script kept as a permanent regression test before merging.
