# Build Formal Verification Skill

Create or maintain a reproducible formal verification check and cold-runnable repo-local verification skill for the highest-risk invariant, race, state machine, parser, or unsafe-code property in a repository—choosing the lowest-cost suitable verifier and separating verification drift from real product bugs.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched create-mode original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/build-formal-verification-skill/prompt.md
```

## Attribution

- **Author:** Lauren Tan (`@poteto`) / `pstack` (`cursor/plugins`)
- **Source:** [cursor/plugins pstack create-formal-verification-skill](https://github.com/cursor/plugins/blob/main/pstack/skills/create-formal-verification-skill/SKILL.md) and [maintain-formal-verification-skill](https://github.com/cursor/plugins/blob/main/pstack/skills/maintain-formal-verification-skill/SKILL.md)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md), capturing [create-formal-verification-skill/SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/create-formal-verification-skill/SKILL.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET_SCOPE` | `current-repository` | `current-repository` or explicit module, service, or file path |
| `PROPERTY` | `auto-select-highest-risk-invariant` | `auto-select-highest-risk-invariant` or explicit invariant/race/safety property |
| `MODE` | `create` | `create` \| `maintain` |
| `OUTPUT_MODE` | `apply` | `apply` \| `read-only` |

## Execution Notes

- **First formal check in a repo (default):** Run with `MODE: create` to select the highest-consequence property tests rarely reach, pick the lowest-cost reproducible verifier (model checker such as TLA+, code-level/SMT verifier, proof assistant, or generated property tests), author a cold-runnable verification skill with coverage map and sync commit, and prove it catches a deliberate break.
- **Reconciling after merges or refactors:** Set `MODE: maintain` to diff covered, moved, renamed, and new state-touching code since the recorded sync commit, update the model/harness from the code before rerunning, re-prove failure detection, and distinguish verification drift from product bugs while keeping verification edits separate from product fixes.
- **Read-only audit or scoping:** Set `OUTPUT_MODE: read-only` to report proposed properties, tool choices, bounds, drift or bug diagnoses, and recommended skill or model updates without modifying tracked files or installing host tools.
