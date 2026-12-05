# Mining Transcripts and Curating the Prompt Pack

Run periodically or after major sessions to turn recurring user corrections, expectations, and failure modes into lean, contradiction-free updates to this prompt pack.

## Step 1: Extract and De-Identify Raw Prompts

1. Gather user prompts, multi-turn corrections, interview answers, and review feedback from recent session transcripts into a scratch extract outside the prompt pack.
2. Separate genuine work sessions from synthetic smoke tests or routing probes so probe volume does not skew recurrence counts.
3. Strip all personal names, usernames, organization names, repository names, AI vendor or model names, and host paths, mapping each concrete term to a strictly generic concept.
4. Done when: every extracted prompt is accounted for, deduplicated by exact text, and free of identifying or vendor-specific literals.

## Step 2: Cluster Recurring Signals and Triage Faults

1. Group extracted expectations and failure modes by distinct task family rather than raw prompt count so sharded batches cannot inflate one-off themes.
2. Before blaming prompt text for a failure, classify the root cause: missing deterministic check or linter, harness or sandbox mismatch, evaluation grader defect, one-off noise, or genuine recurring instruction gap.
3. Keep only patterns that recur across multiple task families or prevent high-severity failures (safety, data loss, fabrication, or silent conflict).
4. Done when: each candidate rule lists its recurrence evidence, failure mode prevented, and confirmation that no existing rule already covers it.

## Step 3: Place Rules in the Lowest-Frequency Tier

Apply this placement ladder in order, stopping at the first layer that solves the problem:

1. **Deterministic mechanism (outside prose):** Code design, static analyzer, formatter, hook, or automated test when a machine can decide the rule.
2. **Existing module or workflow:** Add or refine one concise bullet inside the single owning module or workflow file.
3. **New on-demand module or workflow:** Create a new spoke only when a coherent, recurring concern does not fit an existing file, and add one trigger-first row in the root `Read when` table.
4. **Root prompt:** Promote to the always-loaded root only if the rule applies to virtually every session and its removal causes repeatable mistakes.

## Step 4: Prune, De-Conflict, and Verify Budgets

1. Check for overlaps or contradictions across every file in the pack; consolidate duplicates into one canonical owner and delete stale or redundant lines.
2. Re-test older guardrails after model upgrades and remove rules that current models follow reliably without prompting.
3. Verify every structural invariant before committing:
   - Root prompt stays within 70–120 lines (strictly under 150 lines).
   - Every module and workflow is directly linked in one hop from the root table (zero orphan spokes, zero broken links, zero required spoke-to-spoke chains).
   - Any file over 100 lines includes a Markdown table of contents with at least three `](#` links in its first 40 lines.
   - Zero vendor, tool, organization, user, repository, or host-path leaks in core files (and zero cross-vendor or private/host-path leaks in optional `adapters/`), with zero all-caps emphasis markers anywhere in `prompts/`.
4. Done when: link checks, leak checks, line-count checks, and contradiction checks all pass with zero defects.
