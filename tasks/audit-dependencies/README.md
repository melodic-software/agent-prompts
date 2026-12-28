# Audit Dependencies

Review every package and library used in a project to identify dependencies that can be removed, consolidated, replaced with native capabilities, or inlined—making the codebase lighter and faster with zero regressions.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-dependencies/prompt.md
```

## Attribution

- **Author:** Chris (`@_khrus`)
- **Date:** 2026-12-01
- **Source:** [x.com/_khrus/status/2127657073265819851](https://x.com/_khrus/status/2127657073265819851)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit workspace/package path list |
| `OPTIMIZE_FOR` | `all` | `all` \| `bundle-size` \| `runtime-perf` \| `maintenance-surface` |
| `OUTPUT_MODE` | `read-only` | `read-only` \| `apply` |
