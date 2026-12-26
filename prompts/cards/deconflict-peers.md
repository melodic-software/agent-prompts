Deconflict active in-flight work before touching shared state:

- Inspect peer session transcripts across all hosts, active worktrees, feature branches, open PRs, issues, and recent activity (`< 1h`); leave actively owned peer work untouched unless stalled.
- Parallelize only independent slices with disjoint write boundaries.
- For tangential out-of-scope discoveries, stay focused and emit a self-contained copy-paste prompt naming the target repo or session.
