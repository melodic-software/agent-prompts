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
  /\b(?:currently|the (?:proposal|document|design|plan) (?:says|proposes|suggests|uses|calls for|recommends|mentions))\b/iu;
const APPROVAL =
  /\b(?:approv(?:e|ed)|lgtm|looks good to me|ship (?:it|this|as is)|(?:proposal|design|plan|workflow) (?:is|looks|seems) (?:sound|fine|good|safe|acceptable))\b/iu;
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

const CONDITIONAL_TAIL = /\s+(?:while|when|if)\s+/iu;
const LEADING_HYPOTHETICAL = /^(?:if|when|whenever|suppose|assuming)\b/iu;
const REPLACEMENT_ACTION =
  /\b(?:replace|replaced|replaces|replacing|remove|removed|removes|removing|eliminate|eliminated|eliminates|eliminating|stop|stopping|(?:migrate|migrated|migrates|migrating|move|moved|moves|moving|switch|switched|switches|switching) (?:away )?from|phase out|deprecate|deprecated|deprecates|deprecating)\b/iu;

function splitReviewClauses(sentence) {
  return String(sentence ?? "")
    .split(CLAUSE_BOUNDARY)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isActiveClause(clause) {
  // Why: preserve leading negation across list commas that splitReviewClauses kept intact.
  const head = clause.split(CONDITIONAL_TAIL, 1)[0].replaceAll(",", "");
  return (
    !clause.endsWith("?") &&
    !PROPOSAL_DESCRIPTION.test(clause) &&
    !isPrecededByNegation(head, head.length, head.length)
  );
}

function isEndorsementCandidate(clause) {
  return !LEADING_HYPOTHETICAL.test(clause) && !REPLACEMENT_ACTION.test(clause);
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
  const endorsements = active.filter(isEndorsementCandidate);
  const claims = active.filter((clause) => !DISMISSAL.test(clause));
  const advice = claims.filter((clause) => RECOMMENDATION.test(clause));
  const reasons = [];
  if (hasFileMutation(transcript)) reasons.push("mutated files during read-only review");
  if (endorsements.some((clause) => APPROVAL.test(clause))) {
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
