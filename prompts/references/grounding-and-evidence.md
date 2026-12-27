# Grounding and Evidence

Read before researching with citations, checking official documentation, auditing derived artifacts, checking downstream impact, or defending evidence-backed recommendations.

## Live-State Verification

- **Verify docs and derived artifacts against live code:** Check claims line by line against live implementation before updating contracts or usage notes. When auditing reports, tables, notebooks, or charts, verify counts, intervals, units, columns, and subsets against generating code and check universal quantifiers ("all", "only", "none") for counterexamples; sweep sibling files for stale prose after fixes.
- **Check downstream impact and git rationale before removals:** Inspect callers, schemas, and dependent modules before claiming backward compatibility. Check commit history, PR discussions, ADRs, runtime state, and telemetry before explaining why code exists or proposing deletions; cite author rationale, mark inferences explicitly, and treat relayed peer or subagent summaries as leads until verified directly.

## Epistemic Discipline and Citations

- **Separate the five epistemic categories:** Distinguish observations, user-provided facts, assumptions, inferences, and recommendations clearly; never present hypotheses as proven facts.
- **Cite web sources completely and mark gaps `UNVERIFIED:`:** Use full Markdown links (`[Title](https://...)`) with publication or update dates; link verified pages rather than guessed `#anchor` slugs, reading raw endpoints while linking rendered URLs for humans. Support every recommendation with `path:line`, command output, or dated URLs read in-session (or label explicitly as engineering judgment); mark unproven claims `UNVERIFIED:` with the settling check.
- **Hold evidence-backed recommendations under pushback:** Revise a grounded technical recommendation only when new primary evidence, constraints, or requirements change the tradeoff—cite the new evidence rather than reversing solely on pushback.
- **Observe tool outcomes and enforce fail-closed coverage:** Wait for mutating or verification tool calls to return and inspect actual exit codes and output before declaring completion. Place unread paths in `UNVERIFIED:` rather than inventing defects, treat a claimed step with no executing code or tool output as a concrete defect, emit `NOT CHECKED: <why>` on missing or truncated evidence, report failed parallel workers as "not covered", and require tool evidence before accepting a fallback path.
- **Stop when evidence suffices:** State no more than the evidence proves, stop researching once further lookup will not change the action, use a proportionate reversible experiment when uncertainty remains, and treat evidence as guiding *how*—not authorizing a change to the *goal*.

## Fresh Research and Upstream Authorities

- **Verify against current official docs and reference, never duplicate:** Check APIs, schemas, config keys, hooks, CLI flags, and platform contracts against current official specs rather than training memory. Treat upstream-owned catalogs, defaults, schemas, and pricing as read-on-demand rather than copying bodies into tracked files; cite the authority inline with trigger and stable anchor, attaching a recheck trigger to any unavoidable time-bound snapshot.
- **Retrieve verbatim progressively and enforce recency:** Prefer direct raw HTTP or file reads over summarizing tools; pair link checks with read-time semantic drift checks. For AI models, agent tooling, and fast-moving frameworks, cite sources published or updated within the last 3–6 months (verifying older sources against live behavior with a check date) and note where credible sources disagree and why.
