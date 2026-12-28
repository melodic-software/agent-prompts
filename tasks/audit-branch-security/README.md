# Audit Branch Security

Run an adversarial, diff-scoped security review that discovers the repository's native security patterns first, traces untrusted inputs to sensitive sinks, filters false positives independently, and reports only high-confidence exploitable vulnerabilities.

## Quick Use

Paste into any web- or shell-capable agent (or open [prompt.md](prompt.md) and click **Copy raw file**):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering):

- Task: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/audit-branch-security/prompt.md
```

## Attribution

- **Author:** Original (`agent-prompts`)
- **Source:** Original (`agent-prompts`)
- **Mode:** Parameterized portable core ([prompt.md](prompt.md))

## Parameters

| Parameter | Default | Allowed Values / Format |
| :--- | :--- | :--- |
| `BASE_REF` | `merge-base` | `merge-base` \| `main` \| `<branch-or-sha>` |
| `FOCUS_AREAS` | `all` | `all` \| `auth-authz` \| `injection` \| `data-exposure` \| `supply-chain` \| `llm-agent` \| `<custom comma-separated areas>` |
| `CONFIDENCE_FLOOR` | `8/10` | Minimum exploitability confidence from `1/10` to `10/10`; list candidates below this threshold in the coverage summary instead of reporting them as findings |
| `OUTPUT_MODE` | `read-only` | `read-only` |

## Execution Notes

- **Pre-merge branch review (default):** Run with defaults (`BASE_REF: merge-base`, `FOCUS_AREAS: all`, `CONFIDENCE_FLOOR: 8/10`) to audit all changes since the branch diverged from the default branch.
- **Targeted auth or injection audit:** Narrow `FOCUS_AREAS` to `auth-authz`, `injection`, `data-exposure`, `supply-chain`, or `llm-agent` when reviewing sensitive subsystems.
- **Release-branch comparison:** Set `BASE_REF` to a release tag or commit SHA to audit the full delta between releases.
