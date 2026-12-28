# Copy-Paste Starters

Human-facing starter prompts ready to copy and paste into any AI session. Every starter is stored as a clean `.md` file with zero meta-headers so GitHub renders it legibly and provides a one-click **Copy raw file** button.

- **`starters/`** — Raw copy-paste prompts humans submit to any AI session.
- **`prompts/`** — What agents read at runtime (vendor-, organization-, user-, and host-free rules, references, and workflows).
- **`adapters/`** — Optional single-runtime discovery bindings paired with `prompts/`.
- **`tasks/`** — Isolated, source-attributed saved task and audit slices paired with optional per-task harness overlays.

## Starter Index

| Starter | When to Paste | Mode |
| :--- | :--- | :--- |
| [remote-fetch.md](remote-fetch.md) | Starting any general task in a web- or shell-capable session without a harness adapter | Compact remote-fetch (portable) |
| [remote-fetch-with-adapter.md](remote-fetch-with-adapter.md) | Starting any general task with a canonical runtime binding from [adapters/README.md](../adapters/README.md) | Compact remote-fetch (with adapter) |
| [remote-fetch-task.md](remote-fetch-task.md) | Composing `ROOT.md` + optional adapter + a saved task from [tasks/README.md](../tasks/README.md) + optional per-task harness overlay | Compact remote-fetch (task composition) |
| [self-contained.md](self-contained.md) | Pasting the `ROOT.md` rules inline when fetching is limited; the kernel and on-demand files still load from a local `prompts/` or the raw URL, so use `standalone-universal.md` or `engineering-rules.md` when fully offline | Full self-contained (`ROOT.md` + task) |
| [standalone-universal.md](standalone-universal.md) | **Universal anytime core (front-loaded, mid-session, or end):** lean (<= 3,000 bytes), zero-URL, org- and harness-agnostic core with `Overrides` + `Task` slots | Standalone anytime core (zero external URLs or org names) |
| [engineering-rules.md](engineering-rules.md) | Giving any agent the compact kernel for alignment, architecture, identity, structure, enforcement, observability and delivery (generated from `prompts/kernel.json`) | Standalone principles (zero URLs or org names) |
| [requirements-interview.md](requirements-interview.md) | Running a structured multi-round requirements interview and read-only plan before coding | Focused remote-fetch (workflow) |
| [architecture-and-design.md](architecture-and-design.md) | Comparing architectural options, defining boundaries, or planning structural refactors | Focused remote-fetch (reference) |
| [cloud-orchestrate.md](cloud-orchestrate.md) | Splitting work between a local session and cloud runs, then collecting the results | Focused remote-fetch (workflow) |
| [debug-and-recover.md](debug-and-recover.md) | Investigating a bug, failing check, flaky test, or stalled retry loop | Focused remote-fetch (workflow) |
| [review-and-audit.md](review-and-audit.md) | Reviewing a diff, branch, or pull request adversarially or running a closed-set audit | Focused remote-fetch (workflow) |
| [mine-and-curate-prompts.md](mine-and-curate-prompts.md) | Mining past session transcripts into lean, contradiction-free prompt updates | Focused remote-fetch (workflow) |

## Usage Notes

1. Open any starter above, click **Copy raw file**, and replace the `<...>` placeholder(s), or type under the empty `## Task` heading where there is none, before submitting.
2. Pin `main` to a commit SHA or release tag if an index-cached fetcher serves stale default-branch content.
3. For system prompts or custom instructions, copy [prompts/ROOT.md](../prompts/ROOT.md) without `---` or `## Task`. Unless the agent has a local `prompts/` folder, replace `<PROMPTS_BASE_URL>` with your raw `prompts/` URL so the kernel and on-demand files load. For repository mounts, copy or submodule the whole `prompts/` folder.
