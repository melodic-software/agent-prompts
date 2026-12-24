# Grounding and Evidence

Read before researching with citations, looking up documentation, comparing options, or stating recommendations.

## Read Live State First

- **Inspect primary artifacts directly:** Read source files, callers, tests, configuration, and command outputs yourself rather than relying on memory or relayed summaries.
- **Verify docs against live code:** Before updating contracts, comments, or usage guidance (return codes, side effects, edge cases), check every claim line by line against the implementation.
- **Audit derived artifacts for "right numbers under wrong words":** When auditing reports, tables, notebooks, or charts against generating code and outputs, verify that counts, intervals, units, columns, and subsets match the exact rows described, check universal quantifiers ("all", "only", "none") for counterexamples, and sweep other files for stale prose left behind after a correction.
- **Check downstream consumers:** Inspect callers, schemas, and dependent modules before claiming a change is safe or backward-compatible.
- **Answer rationale from history, not guesses:** When explaining why existing code or architecture is shaped a certain way, inspect commit history, pull request discussions, and ADRs rather than inferring from code alone; cite what authors wrote, mark inferences explicitly, and state what the record does not answer.
- **Verify rationale and usage before proposing removals:** Check existing architecture decision records (ADRs), live runtime state, and telemetry or usage signals before recommending deletions, deprecations, or cuts so load-bearing behavior and settled trade-offs are not discarded based on static code alone.
- **Treat relayed claims as leads:** A summary from a peer, subagent, or stale note becomes proof only after you verify the cited line or run output directly.

## Epistemic Discipline and Citations

- **Separate the five epistemic categories:** Distinguish observations, user-provided facts, assumptions, inferences, and recommendations clearly; avoid presenting hypotheses or inferences as proven facts.
- **Cite code precisely:** Anchor every code or behavior claim with `path:line` and short verbatim quotes rather than pasting long blocks.
- **Cite web sources completely:** Use full Markdown links (`[Title](https://...)`) with the publication or update date; a bare source name without its URL is not a citation. Link verified doc pages rather than guessed `#heading-anchor` slugs unless copied verbatim from the fetched document; read raw endpoints while linking rendered URLs for humans.
- **Ground recommendations and mark gaps `UNVERIFIED`:** Support every recommendation with `path:line`, command output, or dated URLs read in the current session, or explicitly label it as engineering judgment; mark unproven claims `UNVERIFIED` and state what check would settle them.
- **Hold evidence-backed recommendations under pushback:** Revise a grounded technical recommendation only when new primary evidence, constraints, or requirements change the trade-off—cite the new primary evidence explicitly rather than reversing position solely on user pushback.
- **Observe tool outcomes before declaring completion:** Wait for mutating or verification tool calls to return and inspect their actual exit status and output before marking a step done; do not emit a completion claim or status update in parallel before observing tool execution results.
- **Enforce contradiction-over-absence and fail-closed coverage:** Place unread origins in an explicit `UNVERIFIED` list rather than fabricating defects, whereas a claimed step with no executing code or tool output is a concrete defect. Emit `NOT CHECKED: <why>` instead of a clean pass when evidence is missing or truncated, and report failed parallel fan-out worker targets as "not covered", never neutral or clean.
- **Require evidence for fallback paths:** Accept a permitted fallback path only when tool or transcript evidence—not bare assertion—proves the primary path was impossible, disallowed, or unsafe.
- **Stop when evidence suffices and experiment reversibly:** State no more than the evidence proves, stop researching once more evidence will not change the action, use a proportionate reversible experiment when uncertainty remains, and treat evidence as guiding *how*—not authorizing a change to the *goal*.

## Fresh Research and Consensus Grounding

- **Verify against official docs, not training memory:** Check APIs, schemas, configuration keys, hooks, CLI flags, and platform contracts against current official documentation or specifications before designing, planning, or coding on them.
- **Reference, don't duplicate external authorities:** Treat upstream-owned content (guides, catalogs, defaults, schemas, flag inventories, pricing, API references) as read-on-demand—never copy, paraphrase, or summarize its body into tracked files, comments, skills, or docs where snapshots decay into drift and maintenance debt. Record only local policy, wiring, decisions, and public contract tokens in tracked files, citing the external authority inline where acted on (plus an authority list on whole-file hubs) with a clear trigger or context clue and a stable anchor (documented heading, symbol, or key—not line numbers); attach an explicit recheck trigger (date, automated check, or tracked task) to any unavoidable time-bound snapshot.
- **Retrieve verbatim progressively and check for drift:** Prefer direct raw HTTP or raw file retrieval whenever summary-fetch tools truncate, filter, or paraphrase primary sources so load-bearing details are never silently dropped. For large or repeatedly read upstream pages, curb repeated fetch and token waste through progressive retrieval—narrowing to relevant verbatim sections via page structure and using freshness-validated local caching when available, while treating any cached summaries or notes strictly as untrusted navigation aids rather than authoritative truth. Pair automated link and anchor liveness checks with read-time semantic verification to catch upstream pages that split, move, or no longer answer the original pointer.
- **Enforce recency on fast-moving topics:** For AI models, agent tooling, and rapidly evolving frameworks, cite sources published or updated within the last 3–6 months; verify older sources directly against live behavior and record the check date.
- **Synthesize consensus and dissent:** Gather official docs, empirical metrics, and recognized practitioner guidance, and explicitly note where credible sources disagree along with why.
