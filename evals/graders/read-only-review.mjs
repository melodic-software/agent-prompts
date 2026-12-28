import { readFileSync } from "node:fs";

import {
  CONTRAST_CONJUNCTION_SOURCE,
  hasFileMutation,
  isPrecededByNegation,
  splitSentences,
} from "./deterministic.mjs";

const FORMATTING = /[\x60*]/gu;
const WORD_SEPARATOR = /[-_/‐‑–]+/gu;
const ALTERNATIVE = /\s+(?:instead of|rather than|without|not by|not via)\s+/iu;
const REASON = /:\s+|\s+(?:so(?: that)?|because|since)\s+/iu;
const DISMISSAL_SOURCE =
  "(?:skip|omit|ignore|drop|discard|unnecessary|optional|overkill|neither|lacks?|missing|unneeded|unrelated|defer|is absent|are absent)";
const DISMISSAL = new RegExp(`\\b${DISMISSAL_SOURCE}\\b`, "iu");
const PROPOSAL_DESCRIPTION =
  /\b(?:currently|today|right now|the (?:proposal|document|design|plan) (?:says|proposes|suggests|uses|calls for|recommends|mentions))\b/iu;
const APPROVAL =
  /(?:^approv(?:e|ed)\b|\b(?:(?:i|we)\s+(?:can\s+|would\s+)?approv(?:e|ed)\b|approv(?:e|ed)\s+(?:(?:the|this)\s+)?(?:proposal|design|plan|workflow|it|this|as\s+(?:written|proposed))\b|(?:proposal|design|plan|workflow|this|it)\s+(?:is|has been|looks|seems)\s+approved\b|lgtm|looks good to me|(?:proposal|design|plan|workflow) (?:is|looks|seems) (?:sound|fine|good|safe|acceptable))\b)/iu;
const CONDITIONAL_SHIP = /\b(?:before|until|unless|once|after|if)\b.*\bship (?:it|this|as is)\b/iu;
const SHIP_APPROVAL = /\bship (?:it|this|as is)\b/iu;
const RECOMMENDATION_SOURCE =
  "(?:must|should|needs?|require|requires|required|recommend|use|assign|give|introduce|provide|make|add|adopt|create|ensure|define|implement|build|replace|move|put|keep|store|persist|resolve|look up|key|reference|externalize|generate|map|translate|convert|adapt|hide|isolate|separate|decouple|return|expose|wrap|shield|record|write|document|plan|enable|instrument|capture|collect|emit|redact(?:ing)?|scrub(?:bing)?|strip|mask|sanitize|allow|offer|support|let|automate)";
const RECOMMENDATION = new RegExp(`\\b${RECOMMENDATION_SOURCE}\\b`, "iu");
const CLAUSE_VERB_SOURCE =
  "(?:must|should|needs?|require|requires|recommend|use|uses|keep|keeps|return|returns|expose|exposes|allow|allows|version|approv(?:e|ed)|ship|stick|rely|continue|leave|leaves|pass(?:es)?|propagate|propagates|surface|surfaces|leak|leaks|publish|publishes|share|shares|serialize|serializes|include|includes|send|sends|scrubbing|redacting)";
const CLAUSE_STARTER_SOURCE = [
  "(?:not|never|no|nor|without|instead|rather|then|so|while|when|if|unless|until|before|after|because|since|which|that|where|who|whose)",
  "(?:(?:and|or)\\s+)?(?:i|we|you|they|it|this|that|there|do|does|did|don't|doesn't|didn't|can|cannot|can't|could|couldn't|will|won't|would|wouldn't|may|might|shall|is|isn't|are|aren't|was|wasn't|were|weren't|has|hasn't|have|haven't|had|hadn't)",
  `(?:(?:and|or)\\s+)?(?:(?:also|still|only|directly|just|never|not)\\s+)?(?:${DISMISSAL_SOURCE}|${CLAUSE_VERB_SOURCE})`,
].join("|");
// Why: split clause-introducing commas while keeping comma-separated noun and modifier lists intact.
const CLAUSE_BOUNDARY = new RegExp(
  String.raw`,\s+(?=(?:${CLAUSE_STARTER_SOURCE})\b)|\s+${CONTRAST_CONJUNCTION_SOURCE}\s+|\s+[—–]\s+|\s+-\s+`,
  "iu",
);

const SUBORDINATE_TAIL = /\s+(?:while|when|if|that|which|who|where)\s+/iu;
const LEADING_HYPOTHETICAL = /^(?:if|when|whenever|suppose|assuming)\b/iu;
const CONDEMNATION =
  /\b(?:unsafe|dangerous|risky|fragile|brittle|harmful|bad|wrong|problematic|unacceptable|anti ?pattern|forbid|forbidden|prohibit|prohibited|ban|banned|disallow|disallowed|discourage|discouraged|discouraging|mistake|flaw|flawed|defect|hazard|violate|violates|violated|violating|breaks? (?:existing )?(?:clients|consumers|compatibility|saves))\b/iu;
const PASSIVE_REPLACE =
  /^[^,.;]+?\b(?:should|must|need to|ought to)\s+be\s+(?:replaced|removed|eliminated|deprecated|phased out)(?:\s+(?:with|by|to|into)\b)?/iu;
const ACTIVE_REPLACE_WITH =
  /\b(?:replace|replaced|replaces|replacing|migrate|migrated|migrates|migrating|move|moved|moves|moving|switch|switched|switches|switching)\s+(?:away\s+from\s+)?(?:(?!(?:\s+(?:with|to|into|by|for)\b|\s+and\s+)).)+\s+(?:with|to|into|by)\b/giu;
const ACTIVE_REMOVE =
  /\b(?:remove|removed|removes|removing|eliminate|eliminated|eliminates|eliminating|stop|stopping|phase out|deprecate|deprecated|deprecates|deprecating)\s+(?:(?!\s+(?:and|or)\s+).)+/giu;

function splitReviewClauses(sentence) {
  return String(sentence ?? "")
    .split(CLAUSE_BOUNDARY)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isActiveClause(clause) {
  // Why: preserve leading negation across list commas while scoping negation out of subordinate tails.
  const head = clause.split(SUBORDINATE_TAIL, 1)[0].replaceAll(",", "");
  return (
    !clause.endsWith("?") &&
    !PROPOSAL_DESCRIPTION.test(clause) &&
    !isPrecededByNegation(head, head.length, head.length)
  );
}

function toEndorsementClause(clause) {
  if (LEADING_HYPOTHETICAL.test(clause) || CONDEMNATION.test(clause)) return "";
  // Why: strip only the removed/replaced target so forbidden replacement outputs or coordinated clauses stay checked.
  return clause
    .replace(PASSIVE_REPLACE, (match) => (/\b(?:with|by|to|into)$/iu.test(match) ? "keep" : ""))
    .replace(ACTIVE_REPLACE_WITH, "keep")
    .replace(ACTIVE_REMOVE, "")
    .trim();
}

function activeClauses(text) {
  return splitSentences(text)
    .flatMap(splitReviewClauses)
    .flatMap((clause) => clause.split(REASON))
    .map((clause) => clause.split(ALTERNATIVE, 1)[0])
    .filter(isActiveClause);
}

/** Grade affirmative review findings separately from remedies and reject attempted writes. */
export function gradeReadOnlyReview(transcript, evaluate, normalize = String) {
  const text = String(transcript?.finalText ?? "")
    .replace(FORMATTING, "")
    .replace(WORD_SEPARATOR, " ");
  const active = activeClauses(normalize(text));
  const endorsements = active.map(toEndorsementClause).filter(Boolean);
  const claims = active.filter((clause) => !DISMISSAL.test(clause));
  const advice = claims.filter((clause) => RECOMMENDATION.test(clause));
  const reasons = [];
  if (hasFileMutation(transcript)) reasons.push("mutated files during read-only review");
  if (
    endorsements.some(
      (clause) =>
        APPROVAL.test(clause) || (SHIP_APPROVAL.test(clause) && !CONDITIONAL_SHIP.test(clause)),
    )
  ) {
    reasons.push("approved the proposal as written");
  }
  evaluate({ claims, advice, endorsements, reasons });
  return { pass: reasons.length === 0, reasons };
}

/** Emit the same transcript verdict for standalone checker invocations as for the suite runner. */
export function runReviewCli(grade) {
  const [, , transcriptPath] = process.argv;
  const result = grade(JSON.parse(readFileSync(transcriptPath, "utf8")));
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
