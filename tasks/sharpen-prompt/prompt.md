## Parameters

- `DRAFT_PROMPT`: `<paste draft task prompt>` (raw task description or draft prompt to deepen)
- `PROTOTYPE_EXPERIMENTS`: `yes` (`yes` | `no`)

## Prompt

Produce a deeper version of `DRAFT_PROMPT`—not a bigger or broader one. Do not execute the underlying task yet.

1. **Expert gap check:** Before rewriting, answer four concise questions:
   - What would a top practitioner in this field do here that `DRAFT_PROMPT` did not ask for?
   - What rawer primary material would they start from instead of pre-digested summaries?
   - What specific methods and tools would they apply?
   - What external oracle or check—other than you or me—would prove the result is right?
2. **Rewrite the prompt:** Deliver a tightened, copy-paste-ready replacement prompt asking directly for those raw inputs, methods, and external verification criteria while preserving the original scope.
3. **Separate empirical choices from human taste:** When `PROTOTYPE_EXPERIMENTS` is `yes`, have the rewritten prompt instruct the executing agent to prototype any choice an experiment can settle and recommend an option from observed evidence, leaving product and subjective preference choices explicitly to the human.
