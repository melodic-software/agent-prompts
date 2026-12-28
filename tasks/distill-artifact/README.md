# Distill Artifact

Distill and restructure a specification, standard, prompt, ADR, or technical document into a concise, unambiguous, maximally dense artifact with zero semantic loss—enforcing authoritative vocabulary, lexical economy, single-responsibility structure, zero hardcoded specifics, and a final dogfood audit.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/distill-artifact/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `TARGET` | `<paste source text or file paths>` | Source text pasted below, or explicit file paths to distill |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |

## Execution Notes

- **Inline paste (default):** Leave `OUTPUT_MODE: read-only`, paste source text beneath the prompt, and receive the distilled artifact plus a brief report of reconciled tensions and discretionary choices without modifying tracked files.
- **In-place file distillation:** Point `TARGET` at one or more repository files and set `OUTPUT_MODE: apply` to write the restructured text back in place.
- **Scope boundary:** Use this task to compress and restructure dense normative artifacts (specs, standards, rules, ADRs, prompts) with zero semantic loss. For Diátaxis documentation editing and anti-AI-slop prose cleanup, use [polish-technical-writing](../polish-technical-writing/README.md). For product UI strings and customer-facing copy, use [tighten-copywriting](../tighten-copywriting/README.md). For deepening an under-specified task brief with expert methods and external verification criteria, use [sharpen-prompt](../sharpen-prompt/README.md).
