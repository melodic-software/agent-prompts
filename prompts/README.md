# Agent Operating Prompts

A portable prompt library for software engineering, research, architecture, review, and maintenance. Every file inside `prompts/` (`ROOT.md`, `README.md`, `cards/`, `references/`, `vocabulary/`, and `workflows/`) contains zero vendor, model, tool, repository, organization, operating-system, or personal literals, except published standards and named techniques.

## Quick Start

### Form A: Compact Remote-Fetch Opener (Web or Shell-Capable Agents)

Host `prompts/` (and optionally a sibling `adapters/` directory) in a public git repository, then paste this opener with your raw URLs (omit `Adapter` for portable mode):

```markdown
Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):
- Rules: https://<raw-host>/<owner>/<repo>/<ref>/prompts/ROOT.md
- Prompts base: https://<raw-host>/<owner>/<repo>/<ref>/prompts
- Adapter (optional): https://<raw-host>/<owner>/<repo>/<ref>/adapters/<slug>.md

---

## Task

<your task, goal, or question>
```

Pin `<ref>` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content.

### Form B: Full Self-Contained Prompt (Offline, Hybrid, or System Prompt)

Copy [ROOT.md](ROOT.md) verbatim (opening with `# Operating Rules`). Leave `<PROMPTS_BASE_URL>` and `<HARNESS_ADAPTER>` under `## Loading` unchanged for offline mode, or substitute your raw `https://<raw-host>/<owner>/<repo>/<ref>/prompts` base URL (and optional raw adapter URL) for hybrid mode so matching rows in `## Read When` fetch on demand. In offline mode, also paste [kernel.json](kernel.json), which `ROOT.md` applies first.

For single-message chat paste, append a task boundary at the end:

```markdown
---

## Task

<your task, goal, or question>
```

For system prompts or custom instructions, paste [ROOT.md](ROOT.md) without `---` or `## Task`. Unless the agent has a local `prompts/` folder, replace `<PROMPTS_BASE_URL>` with your raw `prompts/` URL.

### Mount Locally in a Repository

1. Copy or submodule `prompts/` into your project.
2. Add one pointer line in your repository instruction file directing agents to read [ROOT.md](ROOT.md).
3. Repository-local rules override library defaults and optional harness adapters on project conventions while keeping safety and truthfulness invariants intact.

## Finding a File

[ROOT.md](ROOT.md) routes to every reference and workflow. [cards/README.md](cards/README.md) indexes the lifecycle cards and [vocabulary/README.md](vocabulary/README.md) the domain vocabularies. [kernel.json](kernel.json) is the source of the generated engineering-rules starter and card.

## Maintenance

- Run `scripts/check-prompts.sh` for mechanical enforcement of context budgets, one-hop routing, TOC thresholds, and zero-leak portability, and follow [references/prompt-maintenance.md](references/prompt-maintenance.md) for adherence prose standards, evaluation triage, and anti-bloat pruning.
- Follow [workflows/mine-and-curate-prompts.md](workflows/mine-and-curate-prompts.md) periodically to distill recurring signals, consolidate duplicates, and prune rules that newer models follow natively.
