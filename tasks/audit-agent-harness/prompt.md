## Parameters

- `SCOPE`: `current-repository` (or explicit repository, prompt/skill directory, or harness codebase path list)
- `AUDIT_SURFACE`: `both` (`prompts` | `harness` | `both`)
- `UNATTENDED_RUNS`: `auto` (`auto` | `yes` | `no` — whether the target harness executes unattended or background runs requiring a structured problem-reporting tool)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)
- `HARNESS_OVERLAY`: `auto` (`auto` | `none` | explicit overlay path or URL — if this prompt was loaded from a local checkout or remote starter alongside `harnesses/<slug>.md`, apply the matching runtime overlay; on raw copy-paste into an unrelated repository, do not search the target repository for `harnesses/` and instead use your runtime's native prompt or harness audit commands directly)

## Prompt

Audit `SCOPE` across `AUDIT_SURFACE` for agent-harness and prompt anti-patterns that over-constrain capable models, add cost without accuracy gains, or hide resource and environment signals. Execute strictly per `OUTPUT_MODE`: under `read-only`, make zero file edits or state-changing commands; under `apply`, implement minimal unhobbling changes only after confirming a concrete verification or before/after evaluation plan.

### 1. Inventory Target Surfaces and Evidence

1. Enumerate every in-scope file before evaluating:
   - **`prompts` or `both`:** root and nested instruction files, scoped rules, skills, reusable task prompts, tool descriptions, and system prompt templates.
   - **`harness` or `both`:** agent loop orchestration, tool registries and schemas, sub-agent routing/delegation code, verification/evaluator hooks, retry policies, token/turn/timeout configuration, effort settings, and telemetry.
2. Locate any persisted unattended run logs or environment problem reports in `SCOPE` and treat them as primary evidence of real harness friction.
3. Read in-scope files directly rather than guessing from filenames or summaries; list any unreadable or skipped path explicitly as `UNVERIFIED`.

### 2. Audit Against the Ten Unhobbling Criteria

Inspect the inventoried surfaces across all four groups, citing exact `path:line` and concise verbatim quotes:

1. **Patching gaps capable models no longer have:**
   - **Verification rituals:** instructions telling the model to "double-check your work" or repeat completed lookups instead of relying on deterministic final checks.
   - **Redundant review steps:** intermediate evaluator models checking every build stage or tool call instead of a single final completion check with bounded failure-feedback retries.
   - **Reasoning scaffolds:** prompts demanding visible brainstorming/thinking tags, scripted step-by-step reasoning narration, or dedicated think tools when built-in interleaved thinking is available.
2. **Over-prescribing how to solve problems:**
   - **Fixed process guidance:** rigid step sequences where order does not matter, outdated rules lacking *when* and *why* they apply, or blanket style prohibitions unsupported by live checks or architectural intent.
   - **Narrow tools:** overlapping single-purpose tools that cap agent strategy where general simple-interface tools (shell, file, SQL) perform better; distinguish and keep narrow tools that enforce a real security/permission boundary or are backed by eval proof.
   - **Mis-calibrated sub-agents:** mandatory delegation rules or fixed org-chart specialist roles that fragment context and duplicate lookups instead of defaulting to one agent with on-demand skills and context-driven delegation.
3. **Hiding or distorting resource signals:**
   - **Undersized token or turn budgets:** fixed limits sized for older models without native thinking that trigger premature wrap-up or uncollected handoff notes rather than acting as generous backstops.
   - **No sense of time:** enforced timeouts without surfacing elapsed wall-clock time or remaining budget so the agent cannot pace work or sub-agent parallelism.
   - **Boosters:** all-caps emphasis words or uncalibrated prose admonitions ("be extra careful") acting as noisy effort proxies instead of tuning the runtime effort setting or stating concrete stakes.
4. **Unattended problem-reporting channel (when `UNATTENDED_RUNS` is `yes` or unattended execution is detected under `auto`):**
   - Check whether unattended runs expose a structured agent-callable tool for reporting task or environment failures (missing files, broken credentials, tools failing silently without an error) and whether those reports persist for future harness audits.

### 3. Separate Anti-Patterns from Justified Structure

Do not flag justified structure as an anti-pattern. Explicitly classify each candidate as **Anti-Pattern**, **Borderline**, or **Justified**, preserving:

- Safety, security, permission, secret-handling, and approval boundaries.
- Deterministic final completion checks paired with bounded failure-feedback retries.
- Order-critical workflows where sequence genuinely prevents data loss or invalid state.
- Narrow tools enforcing a real trust boundary or proven useful by evals.
- Author-independent verification or isolated parallel writes where context separation earns its cost.

### 4. Report and Verify

Deliver an evidence-grounded report containing:

1. **Coverage Manifest:** `N/N` count of files inspected (`UNVERIFIED` list for any unreadable paths) and any persisted problem reports reviewed.
2. **Ranked Findings (`High`, `Medium`, `Low`):** For each anti-pattern or borderline item, state criterion, exact `path:line`, verbatim quote, classification, concrete cost or failure impact, and minimal remediation (plus a brief **Verified Justified Structure** list confirming intentional boundaries left untouched).
3. **Unattended Reporting Assessment:** Present/missing status of an unattended problem-reporting tool and persisted-report feedback loop (or `Not applicable` when `UNATTENDED_RUNS` is `no`, or is `auto` and no unattended execution was detected).
4. **Eval and Verification Plan:** Under `read-only`, specify the exact before/after score and cost eval (or repository validator checks) to validate recommended removals; under `apply`, apply minimal edits, run verification/evals, and report verbatim before/after outcomes.
