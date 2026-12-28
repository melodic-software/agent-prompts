# Prune Low-Value Tests

Delete low-signal, tautological, over-mocked, and redundant tests outright—requiring every surviving test to name the specific bug it catches—and report before/after test count and runtime.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/prune-low-value-tests/prompt.md
```

## Attribution

- **Author:** Pontus Abrahamsson (`@pontusab`)
- **Date:** 2026-12-06
- **Source:** [x.com/pontusab/status/2129704784974524611](https://x.com/pontusab/status/2129704784974524611)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original transcribed from the attached prompt card ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit test directory/suite list |
| `OUTPUT_MODE` | `apply` | `read-only` \| `apply` |
