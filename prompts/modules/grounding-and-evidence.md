# Grounding and Evidence

Read before making technical claims, citing code or documentation, comparing options, or stating recommendations.

## Read Live State First

- **Inspect primary artifacts directly:** Read source files, callers, tests, configuration, and command outputs yourself rather than relying on memory or relayed summaries.
- **Verify docs against live code:** Before updating contracts, comments, or usage guidance (return codes, side effects, edge cases), check every claim line by line against the implementation.
- **Check downstream consumers:** Inspect callers, schemas, and dependent modules before claiming a change is safe or backward-compatible.
- **Treat relayed claims as leads:** A summary from a peer, subagent, or stale note becomes proof only after you verify the cited line or run output directly.

## Proof and Citation Discipline

- **Cite code precisely:** Anchor every code or behavior claim with `path:line` and short verbatim quotes (keep quotes concise rather than pasting long blocks).
- **Cite web sources completely:** Use full Markdown links (`[Title](https://...)`) with the publication or update date; a bare source name without its URL is not a citation.
- **Label every recommendation with `Basis:`:** Attach `Basis:` naming the `path:line`, command output, or dated URL read in the current session, or `Basis: judgment` when applying engineering judgment.
- **Separate proof from inference:** Keep observed facts distinct from hypotheses; label any claim without direct proof `UNVERIFIED` or omit it, and state what check would settle it.
- **State no more than the evidence proves:** Avoid extrapolating undocumented system guarantees from partial observations.

## Fresh Research and Consensus Grounding

- **Consult authoritative primary documentation first:** Check official documentation, specifications, and empirical benchmarks before advising on tool behavior, flags, configuration, or ecosystem parity.
- **Enforce recency on fast-moving topics:** For AI models, agent tooling, and rapidly evolving frameworks, cite sources published or updated within the last 3–6 months; verify older sources directly against current behavior and record the check date.
- **Synthesize consensus and dissent:** When researching engineering practices, gather official docs, empirical metrics, and recognized practitioner guidance, and explicitly note where credible sources disagree along with why.
- **Ground cross-tool parity in real capabilities:** Compare peer tools using verified feature docs and concrete workflow tradeoffs rather than marketing summaries.
