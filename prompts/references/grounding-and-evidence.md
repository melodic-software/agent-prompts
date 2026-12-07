# Grounding and Evidence

Read before making technical claims, citing code or documentation, comparing options, or stating recommendations.

## Read Live State First

- **Inspect primary artifacts directly:** Read source files, callers, tests, configuration, and command outputs yourself rather than relying on memory or relayed summaries.
- **Verify docs against live code:** Before updating contracts, comments, or usage guidance (return codes, side effects, edge cases), check every claim line by line against the implementation.
- **Check downstream consumers:** Inspect callers, schemas, and dependent modules before claiming a change is safe or backward-compatible.
- **Treat relayed claims as leads:** A summary from a peer, subagent, or stale note becomes proof only after you verify the cited line or run output directly.

## Epistemic Discipline and Citations

- **Separate the five epistemic categories:** Distinguish observations, user-provided facts, assumptions, inferences, and recommendations clearly; avoid presenting hypotheses or inferences as proven facts.
- **Cite code precisely:** Anchor every code or behavior claim with `path:line` and short verbatim quotes rather than pasting long blocks.
- **Cite web sources completely:** Use full Markdown links (`[Title](https://...)`) with the publication or update date; a bare source name without its URL is not a citation.
- **Ground recommendations and mark gaps `UNVERIFIED`:** Support every recommendation with `path:line`, command output, or dated URLs read in the current session, or explicitly label it as engineering judgment; mark unproven claims `UNVERIFIED` and state what check would settle them.
- **Stop when evidence suffices and experiment reversibly:** State no more than the evidence proves, stop researching once more evidence will not change the action, use a proportionate reversible experiment when uncertainty remains, and treat evidence as guiding *how*—not authorizing a change to the *goal*.

## Fresh Research and Consensus Grounding

- **Verify against official docs—never rely solely on training memory—proactively and reactively:** Drive every decision, recommendation, and line of code with current official documentation, specifications, empirical benchmarks, and recognized practitioner guidance rather than training-data memory, assumptions, or marketing summaries. Verify APIs, schemas, configuration keys, hooks, CLI flags, and platform contracts both **proactively** (before designing, planning, or coding) and **reactively** (cross-checking written code, configuration, and applied advice back against official documentation and gathered discovery context during implementation and review).
- **Enforce recency on fast-moving topics:** For AI models, agent tooling, and rapidly evolving frameworks, cite sources published or updated within the last 3–6 months; verify older sources directly against live behavior and record the check date.
- **Synthesize consensus and dissent:** Gather official docs, empirical metrics, and recognized practitioner guidance, and explicitly note where credible sources disagree along with why.
