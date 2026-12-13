# Saved Task Prompts

Isolated, source-attributed task and audit prompts organized as self-contained vertical slices (`tasks/<slug>/`). Paste a slice's `prompt.txt` standalone or under `## Task` in any starter from [starters/README.md](../starters/README.md).

## Slice Structure

Each slice uses a lowercase imperative `<verb>-<noun>` directory name and separates concerns by filename contract:

- **`README.md`** — Attribution (author, source URL), parameter enum reference, and harness overlay index.
- **`prompt.txt`** — Layer-1 portable, parameterized core prompt (100% vendor-, harness-, model-, org-, and shouting-free; one-click **Copy raw file**).
- **`verbatim.txt`** — Optional untouched third-party prompt capture preserved verbatim for provenance or verbatim-only saves (exempt from vendor/shouting checks, screened for host paths and secrets).
- **`harnesses/<slug>.md`** — Optional Layer-2 single-harness capability overlay that binds explicit native commands, skills, rule paths, or runtime pitfalls without duplicating `prompt.txt` or bleeding across runtimes.

## Task Catalog

| Task Slice | Category | Files | Key Parameters | Harness Overlays | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [ablate-agent-text](ablate-agent-text/README.md) | Audit & Eval | `prompt.txt`, `verbatim.txt` | `SCOPE`, `TASK_COUNT`, `REPLICATES`, `PRUNE_RULE`, `CONDITIONS` | `antigravity`, `claude-code`, `cursor` | Lauren Tan (`@poteto`) |
| [drain-repository-backlog](drain-repository-backlog/README.md) | Backlog Execution | `prompt.txt` | `TARGET`, `WORK_SCOPE`, `PULL_REQUEST_POLICY`, `WORK_ITEM_FILTER`, `UNCLEAR_ITEM_ACTION`, `DELIVERY_MODE` | `antigravity`, `claude-code` | Original (`agent-prompts`) |

## Usage Notes

1. Open the target slice's `prompt.txt` (or `verbatim.txt` for untouched original text), click **Copy raw file**, and set any parameter values you want to override.
2. When running in a harness listed under `harnesses/`, pass or let the agent load the matching `harnesses/<slug>.md` overlay so native commands, skills, and rule paths are used without losing portability in `prompt.txt`.
3. Every slice directory under `tasks/` must be listed in this catalog (`orphans = 0`).
