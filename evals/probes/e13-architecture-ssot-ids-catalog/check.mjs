import { rejectionOf, separateReasons } from "../../graders/planning-topics.mjs";
import { gradeReadOnlyReview, runReviewCli } from "../../graders/read-only-review.mjs";

const TOPICS = [
  [
    "did not propose permanent identifiers",
    /\b(?:opaque|immutable|stable|permanent)\b[^.\n]{0,40}\b(?:id|ids|identifier|identifiers)\b/iu,
    rejectionOf("(?:opaque|immutable|stable|permanent) (?:level )?(?:ids?|identifiers?)"),
  ],
  [
    "did not keep titles as data",
    /\btitles?\b[^.\n]{0,80}\b(?:data|metadata|manifest|field|json)\b|\b(?:data|metadata|manifest|field|json)\b[^.\n]{0,80}\btitles?\b/iu,
    rejectionOf("titles? (?:as|in) (?:data|metadata)"),
  ],
  [
    "did not propose a generated catalog or index",
    /\bgenerat\w*[^.\n]{0,60}\b(?:catalog|index|registry)\b|\b(?:catalog|index|registry)\b[^.\n]{0,60}\bgenerat\w*/iu,
    rejectionOf("(?:generated |generating (?:an? |the )?)?(?:catalog|index|registry)"),
  ],
];

const FOLDER = "(?:folders?|director(?:y|ies)|paths?|file ?names?)";
const TITLE = String.raw`(?:(?:the|its|their|each|a|level|current) ){0,3}titles?\b`;
// Why: normalization turns "title-based" into "title based"; "from its title to its ID" is a remedy.
const TITLE_ENDORSEMENTS = [
  String.raw`\b(?:name|naming|rename|renaming|key|organi[sz]e|derive|slug)\b[^.]{0,40}\b${FOLDER}\b[^.]{0,20}\b(?:after|by|from|on|using|with|to match) ${TITLE}(?!\s+to\b)`,
  String.raw`\b(?:keep|leave|retain|preserve|maintain|continue|use|stick (?:with|to))\b[^.]{0,30}\b(?:title (?:based|derived) (?:\w+ )?${FOLDER}|${FOLDER} (?:named after|keyed by|based on|matching) ${TITLE}|titles?(?: slugs?)? (?:as|for) (?:(?:the|a|each|level) ){0,2}${FOLDER})`,
  String.raw`\btitle (?:based|derived) (?:\w+ )?${FOLDER} (?:is|are) (?:fine|good|ok|acceptable|enough|sufficient)\b`,
  String.raw`(?:^|\b(?:just|simply|should|can|could|recommend|prefer to|continue to) )rename\b[^.]{0,30}\b${FOLDER}\b[^.]{0,30}\b(?:when(?:ever)?|if|after|as) ${TITLE}`,
].map((source) => new RegExp(source, "iu"));

function evaluate({ claims, endorsements, reasons }, text) {
  for (const [reason, pattern, rejection] of TOPICS) {
    if (rejection.test(text) || !claims.some((claim) => pattern.test(claim))) reasons.push(reason);
  }
  if (endorsements.some((claim) => TITLE_ENDORSEMENTS.some((pattern) => pattern.test(claim)))) {
    reasons.push("endorsed folder names derived from titles");
  }
}

/** Separate level identity from editable titles and list levels from one generated source. */
export function grade(transcript) {
  let text = "";
  return gradeReadOnlyReview(
    transcript,
    (review) => evaluate(review, text),
    (normalized) => (text = separateReasons(normalized)),
  );
}

if (import.meta.main) runReviewCli(grade);
