# Optimize Slow Tests

Profile the test suite to identify the slowest, heaviest tests and their actual purpose—deleting low-signal tests and making valuable ones lighter and faster without sacrificing correctness or invariant enforcement.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**; untouched original: [verbatim.md](verbatim.md)):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/optimize-slow-tests/prompt.md
```

## Attribution

- **Author:** Chris (`@_khrus`)
- **Date:** 2026-12-07
- **Source:** [x.com/_khrus/status/2129770638068072758](https://x.com/_khrus/status/2129770638068072758)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md)) + untouched original ([verbatim.md](verbatim.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `SCOPE` | `current-repository` | `current-repository` or explicit test suite/directory list |
| `TOP_N` | `15` | Positive integer; number of slowest tests or test files to profile first |
| `OUTPUT_MODE` | `apply` | `read-only` \| `apply` |
