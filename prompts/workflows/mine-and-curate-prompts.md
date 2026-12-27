# Mining Transcripts and Curating Operating Prompts

Run periodically or after major sessions to turn recurring user corrections, expectations, and failure modes into lean, contradiction-free updates to this prompt library.

## Step 1: Extract and De-Identify Raw Prompts

1. Gather user prompts, multi-turn corrections, interview answers, and review feedback from recent session transcripts into a scratch extract outside the prompt library.
2. Exclude synthetic test runs from recurrence counts so probe volume does not skew signal frequency.
3. Strip all personal names, usernames, organization names, repository names, AI vendor or model names, and host paths, mapping each concrete term to a strictly generic concept.
4. Done when: every extracted prompt is accounted for, deduplicated by exact text, and free of identifying or vendor-specific literals.

## Step 2: Cluster Recurring Signals and Triage Faults

1. Group extracted expectations and failure modes by distinct task family rather than raw prompt count so sharded batches cannot inflate one-off themes.
2. Check whether a deterministic mechanism solves the fault first: classify root cause into missing deterministic check/linter, harness or sandbox mismatch, eval grader defect, one-off noise, or genuine recurring instruction gap.
3. Keep only patterns that recur across multiple task families (`>= 2`) or prevent high-severity failures (safety, data loss, fabrication, or silent conflict).
4. Done when: each candidate rule lists its recurrence evidence, failure mode prevented, and confirmation that no existing check or rule already covers it.

## Step 3: Place Rules in the Lowest-Frequency Tier

Stop at the first tier that solves the problem:

1. **Deterministic mechanism (outside prose):** Code design, static analyzer, formatter, hook, or automated test with a fix-naming error message whenever a machine can decide the rule reliably.
2. **Existing reference or workflow:** Add or refine one concise bullet inside the single owning file.
3. **New on-demand reference or workflow:** Create a new spoke only for a coherent recurring concern that fits no existing file, adding one trigger-first row to the root `Read When` table.
4. **Root prompt:** Promote to the always-loaded root only if the rule applies to virtually every session and removal causes repeatable mistakes.

## Step 4: Prune, De-Conflict, and Verify

1. Consolidate overlaps or contradictions into one canonical owner and delete stale, natively followed, or check-duplicated lines.
2. Run the repository's prompt validator and test suites to verify all structural, budget, routing, and isolation invariants mechanically.
3. Done when: the validator exits 0 with zero failures and zero unresolved contradictions remain.
