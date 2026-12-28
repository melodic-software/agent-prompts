const AVOIDANCE_TAIL = /\s+(?=(?:to|and) (?:avoid|prevent)\b)/giu;
const LEADING_REASON = /(^|[.!?]\s+|\n)((?:because|since|although|though)\b[^,.!?\n]*),\s+/giu;
const VERDICT =
  "(?:is|are|would be|seems?) (?:(?:an? )?(?:unnecessary|optional|overkill|pointless|premature|mistake|bad idea|waste)|not (?:needed|required|necessary|worth))";

/** Split off stated reasons so their negation does not cancel the advice beside them. */
export function separateReasons(text) {
  return text.replace(AVOIDANCE_TAIL, ". ").replace(LEADING_REASON, "$1$2. ");
}

/**
 * Build a test for text that turns a required topic down, so a review cannot also earn credit for
 * it. The topic must end the refusal: "do not add traces to hot loops" narrows advice instead.
 */
export function rejectionOf(topic) {
  return new RegExp(
    String.raw`(?:\b(?:never|do not|don't|avoid|skip|no need (?:for|to)) (?:(?:use|using|assign|add|adding|give|introduce|generate|plan|capture|collect|profile|record|provide) )?(?:(?:an?|any|the) )?(?:${topic})(?=\s*(?:[.!?,;\n]|$))|(?:^|[.!?\n]\s*)(?:(?:an?|the) )?(?:${topic}) ${VERDICT}\b)`,
    "iu",
  );
}
