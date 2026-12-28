# Mining Transcripts and Curating Operating Prompts

Run periodically or after major sessions to distill recurring user corrections and failure modes into lean, contradiction-free updates to this prompt library.

## Step 1: Extract and De-Identify

1. Gather user prompts, multi-turn corrections, interview answers, and review feedback from recent session transcripts into scratch outside the prompt library. Where this library is checked out, `python3 tools/mine-prompts.py --deny-file <file> <transcripts>` de-identifies and deduplicates them; review its output, since it cannot detect unlisted names.
2. Exclude synthetic test runs from recurrence counts so probe volume does not skew signal frequency.
3. Strip personal names, usernames, organization/repository names, vendor/model literals, and host paths, mapping concrete terms to generic concepts.
4. Done when: extracted prompts are deduplicated by exact text and free of identifying or vendor literals.

## Step 2: Cluster and Triage

1. Group expectations and failure modes by distinct task family rather than raw prompt count so sharded batches cannot inflate one-off themes.
2. Classify root cause into missing deterministic check/linter, harness/sandbox mismatch, eval grader defect, one-off noise, or recurring instruction gap; retain only patterns recurring across `>= 2` task families or preventing high-severity failures (safety, data loss, fabrication, silent conflict).
3. Done when: each candidate lists recurrence evidence, prevented failure mode, and confirmation no existing check or rule covers it.

## Step 3: Place in the Lowest-Frequency Tier

Stop at the first tier that solves the fault:

1. **Deterministic mechanism (outside prose):** Code design, types, static analyzer, formatter, hook, or test with a fix-naming error.
2. **Existing spoke:** One concise bullet inside the single owning reference or workflow.
3. **New on-demand spoke:** Only for a coherent recurring concern fitting no existing file, with one trigger-first row in the root `Read When` table.
4. **Root prompt:** Only if the rule applies to virtually every session and removal causes repeatable mistakes.

## Step 4: Consolidate and Verify

1. Merge overlaps into one canonical owner, delete stale or check-duplicated lines, and run the prompt validator and test suites until exit 0 with zero failures.
