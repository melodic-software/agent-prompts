## Parameters

- `SCOPE`: `current-repository` (target files, code, specification, or problem description to reframe)
- `TERM_COUNT`: `8-12` (number of ranked domain terms to teach, e.g., `8-12` or `10`)
- `NEIGHBOR_FIELDS`: `2-3` (number of neighboring disciplines that solved the same shape of problem)
- `OUTPUT_MODE`: `report-and-rewrite` (`report-and-rewrite` | `report-only`)

## Prompt

Teach the operator the exact expert vocabulary for what they are building in `SCOPE`—you can only ask for what you can imagine. Start directly from their actual files, code, and raw description rather than a summary.

If their description could name more than one distinct underlying problem, first list the 2–3 candidate problems it could be, each with the exact term that names it and the observable sign that distinguishes it from the others. Then commit to the most likely one, explain briefly why you picked it, and teach its vocabulary:

1. **Ranked domain terms (`TERM_COUNT`):** List `TERM_COUNT` expert terms ranked by how much each term would change what actually gets built. For each term provide:
   - The term and its meaning in one plain sentence
   - The exact part of the operator's description or code it names
   - One real project, paper, specification, or production system that uses the term that way, with a full URL
   - What knowing the term lets the operator ask an agent for directly
2. **Neighboring fields (`NEIGHBOR_FIELDS`):** Pick `NEIGHBOR_FIELDS` neighboring disciplines that solved the same structural problem under different names. For each field state what carries over, where the analogy breaks, and which terms transfer back.
3. **Blind spots:** Name the high-leverage concerns the operator did not mention yet but should care about for this problem shape.
4. **Reframed description (when `OUTPUT_MODE` is `report-and-rewrite`):** Rewrite the operator's problem or feature description using the new expert vocabulary so it can be pasted directly into a spec, plan, or prompt.

Open and verify every external link live to confirm the cited source actually uses the term in that sense; cut any citation you cannot verify rather than guessing. Zero padding.
