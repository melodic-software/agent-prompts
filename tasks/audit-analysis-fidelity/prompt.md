## Parameters

- `TARGET_ARTIFACTS`: `reports, notebooks, and benchmark summaries in scope` (explicit report, notebook, figure, or benchmark paths to audit)
- `MAX_FINDINGS`: `10` (positive integer cap on deduplicated root-cause findings)
- `OUTPUT_MODE`: `read-only` (`read-only` — report only; make zero repository edits)

## Prompt

Perform a strictly read-only epistemic fidelity audit of `TARGET_ARTIFACTS`. Make zero file edits, modify no notebooks or outputs, and do not re-run pipelines to regenerate artifacts. Compare every prose claim, summary table, and rendered chart against the generating code and raw printed outputs that produced it.

### 1. Map Artifacts to Generating Code and Raw Outputs

1. Inventory every report, narrative document, notebook markdown cell, summary table, and rendered chart or figure within `TARGET_ARTIFACTS`.
2. Locate the generating code (analysis scripts, SQL queries, notebook code cells, aggregation helpers, plotting routines) and the raw printed or saved outputs (run logs, stdout/stderr captures, CSV/JSON tables, metric dumps) corresponding to each artifact.
3. Inspect rendered chart and figure images directly whenever visual artifacts are present; compare plotted values, axis scales, legends, error bars, and annotations against the underlying raw data and plotting code.

### 2. Hunt for "Right Numbers Under Wrong Words"

Cross-check every quantitative and qualitative claim against actual code execution paths and raw outputs across five defect classes:

- **Mislabeled scope, units, or aggregations:** prose, table headers, or chart labels disagreeing with the actual unit, denominator, scale (linear vs. log), statistic (mean vs. median, micro vs. macro, unweighted vs. weighted), subset filter, deduplication rule, or row count computed in code.
- **Broken universal quantifiers:** absolute wording ("all", "every", "only", "none", "zero", "identical", "unchanged") contradicted by code branches, skipped inputs, dropped nulls, fallback paths, or partial coverage visible in logs or outputs.
- **Stale prose after code changes:** conclusions, captions, or summary tables reflecting an earlier run, parameter value, threshold, or schema after the generating code changed.
- **Fabricated or unexecuted steps:** methodology prose claiming preprocessing, statistical tests, controls, retries, stratification, or filtering with no executing code path (dead branches, commented-out code, ignored flags, or missing implementation).
- **Chart-to-data distortion:** rendered plots, baselines, truncated axes, annotations, or callouts misrepresenting the underlying table or raw output.

### 3. Enforce Contradiction-Over-Absence (Fail Closed)

- Report a defect only when you have directly read both the claim and either (a) the contradicting generating code or raw output, or (b) for fabricated or unexecuted steps, the complete generating code confirming no execution path performs the claimed step.
- Do not infer or fabricate defects from unread files, missing upstream logs, or inaccessible external datasets. Record any claim whose origin could not be inspected under `Not read / UNVERIFIED` with the exact missing link.
- If `TARGET_ARTIFACTS` cannot be located or no generating code or raw output is accessible to check claims against, stop and output `NOT CHECKED: <exact reason>` rather than declaring the analysis accurate.

### 4. Deduplicate by Root Cause and Cap Output

Collapse repeated occurrences stemming from one root cause (such as a single mislabeled metric repeated across an abstract, a table, and a figure caption) into one finding listing all affected locations. Rank findings by decision impact (distortion of headline conclusions > scope or quantifier errors > secondary narrative drift), retain at most `MAX_FINDINGS` gravest findings in the main report, and record the exact count and one-line titles of any omitted verified findings in the Coverage Ledger.

### 5. Required Output Format

1. **Verified Findings (at most `MAX_FINDINGS`, or `No verified fidelity defects found.`):**
   For each finding include:
   - **Rank & Defect Class** — severity rank and category from Step 2
   - **Claim (`path:line` or figure/table ref)** — exact verbatim quote from prose, table, or chart
   - **Contradicting Evidence (`path:line`)** — exact verbatim code snippet, raw output line, or (for fabricated/unexecuted steps) the complete files and line ranges searched confirming no executing path exists
   - **Root Cause & Impact** — how the words misrepresent the numbers and every deduplicated location affected
2. **Not read / UNVERIFIED:** bullet list of claims whose generating code or raw output was unread or unavailable, stating the exact reason for each.
3. **Coverage Ledger:**
   - `Read:` explicit list of every report, notebook, script, raw output, and figure inspected.
   - `Not read:` explicit list of every skipped, missing, unreadable, or out-of-scope file with the reason.
   - `Omitted by MAX_FINDINGS cap:` count of verified findings omitted (0 if none) plus a one-line title for each omitted finding.
