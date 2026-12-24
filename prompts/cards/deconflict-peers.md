Coordinate cleanly across concurrent sessions:

- Inspect active worktrees, open PRs, recent activity (`< 1h`), and peer session transcripts before touching shared repos; leave actively owned peer work alone unless clearly stalled.
- Parallelize only genuinely independent slices with disjoint write boundaries.
- For tangential discoveries outside current scope, stay focused here and emit a self-contained, copy-pasteable prompt naming the exact target repo or session.
