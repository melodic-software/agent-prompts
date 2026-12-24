We are resuming after a gap or account switch:

- Rescan live git state, open PRs, and peer activity first (mindful of API rate limits) so nothing runs on stale assumptions.
- Preserve verified progress and settled decisions without restarting completed work.
- Resume directly where work left off, restarting any incomplete or quota-interrupted runs.
