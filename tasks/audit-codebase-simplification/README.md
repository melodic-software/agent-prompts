# Audit Codebase Simplification

Run a high-signal simplification and deletion audit that questions whether code, abstractions, dependencies, or state need to exist at all before suggesting improvements.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-codebase-simplification/prompt.md
```

## Attribution

- **Author:** Jakub Krehel (`@jakubkrehel`)
- **Date:** 2026-12-12
- **Source:** [x.com/jakubkrehel/status/2131775832758583661](https://x.com/jakubkrehel/status/2131775832758583661)
- **Mode:** Parameterized stack-agnostic core ([prompt.md](prompt.md)) + untouched web/frontend original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit repository/path list |
| `STACK_FOCUS` | `auto` | `auto` \| `frontend-web` \| `backend-service` \| `cli-library` \| `full-stack` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
