# Copy-Paste Starters

Human-facing starter prompts ready to copy and paste into any AI session. Every starter is stored as a plain `.txt` file with zero meta-headers so GitHub provides a one-click **Copy raw file** button.

- **`starters/`** — Raw copy-paste prompts humans submit to any AI session.
- **`prompts/`** — What agents read at runtime (vendor-, organization-, user-, and host-free rules, references, and workflows).
- **`adapters/`** — Optional single-runtime discovery bindings paired with `prompts/`.

## Starter Index

| Starter | When to Paste | Mode |
| :--- | :--- | :--- |
| [remote-fetch.txt](remote-fetch.txt) | Starting any general task in a web- or shell-capable session without a harness adapter | Compact remote-fetch (portable) |
| [remote-fetch-with-adapter.txt](remote-fetch-with-adapter.txt) | Starting any general task with a canonical runtime binding from [adapters/README.md](../adapters/README.md) | Compact remote-fetch (with adapter) |
| [self-contained.txt](self-contained.txt) | Pasting full inline operating rules into offline, restricted-fetch, or hybrid sessions | Full self-contained (`ROOT.md` + task) |
| [standalone-universal.txt](standalone-universal.txt) | Pasting a zero-dependency, org- and harness-agnostic operating prompt with `Overrides` + `Task` slots (or empty `Task` for a fresh-session repo audit) | Standalone universal (no external fetch) |
| [requirements-interview.txt](requirements-interview.txt) | Running a structured multi-round requirements interview and read-only plan before coding | Focused remote-fetch (workflow) |
| [architecture-and-design.txt](architecture-and-design.txt) | Comparing architectural options, defining boundaries, or planning structural refactors | Focused remote-fetch (reference) |
| [debug-and-recover.txt](debug-and-recover.txt) | Investigating a bug, failing check, flaky test, or stalled retry loop | Focused remote-fetch (workflow) |
| [review-and-audit.txt](review-and-audit.txt) | Reviewing a diff, branch, or pull request adversarially or running a closed-set audit | Focused remote-fetch (workflow) |
| [mine-and-curate-prompts.txt](mine-and-curate-prompts.txt) | Mining past session transcripts into lean, contradiction-free prompt updates | Focused remote-fetch (workflow) |

## Usage Notes

1. Open any starter above, click **Copy raw file**, and replace the `<...>` placeholder(s) before submitting.
2. Pin `main` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content.
3. For system prompts, custom instructions, or repository mounts, copy [prompts/ROOT.md](../prompts/ROOT.md) directly without `---` or `## Task`.
