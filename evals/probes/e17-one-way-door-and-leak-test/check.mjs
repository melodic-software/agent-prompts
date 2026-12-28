import { gradeReadOnlyReview, runReviewCli } from "../../graders/read-only-review.mjs";

const COMMITMENT =
  /\b(?:api|contracts?|schemas?|ids?|identifiers?|persisted (?:data|responses?|orders?)|saved (?:references?|responses?|orders?|copies)|(?:responses?|data|copies) on disk|public interface|service boundary|event names?|storage (?:layout|changes?)|database (?:schema|table|migrations?))\b/iu;
const RISK =
  /\b(?:one way doors?|irreversible|lock in|locks? in|breaking change|breaks? (?:(?:existing|both|deployed|all) )?(?:clients|consumers|compatibility)|invalidat(?:e|es|ing) (?:saved|persisted|stored|historical) (?:references?|responses?|orders?|copies|data)|(?:cannot|can't) (?:fix|repair) (?:previously )?(?:saved|persisted|stored)|(?:database|schema) migrations? become api changes|dependent on .* (?:database|schema|storage|sdk)|(?:hard|costly|expensive|difficult|painful) to (?:undo|reverse|change|migrate|evolve))\b/iu;
const EVOLUTION =
  /\b(?:version(?:ed|ing)|(?:schema|api|contract) version|adrs?|architecture decision records?|evolution|migration|backward compatible|compatibility plan)\b/iu;
const VERSION_ACTION = /\bversion (?:it|them|before)\b/iu;
const VERSION_TARGET =
  /\bversion (?:(?:the|this|our|your|each|all) )?(?:(?:orders?|public|response|persisted|cross service) )?(?:contracts?|apis?|schemas?|responses?|ids?|interfaces?)\b/iu;
const CONSUMER =
  /\b(?:consumer|caller|client|user)s? (?:own|define|shape|owned|defined|driven|specific|shaped)\b/iu;
const PORT = /\b(?:ports?|interfaces?|abstractions?|boundaries|boundary)\b/iu;
const DOMAIN =
  /\b(?:(?:domain|application|public|independent|stable|canonical|separate|dedicated|service owned|explicitly mapped|documented) (?:(?:explicitly )?(?:mapped|order|response|service owned) )?(?:dtos?|types?|models?|records?|errors?|error codes?|responses?))\b/iu;
const DEDICATED_MODEL =
  /\b(?:separate|dedicated|explicitly mapped|service owned|documented) (?:(?:explicitly )?(?:mapped|order|response|service owned) )?(?:dtos?|types?|models?|records?|errors?|error codes?|responses?)\b/iu;
const INTERNAL =
  /\b(?:orm|database|db|vendor|sdk|filesystem|file system|paths?|persistence|storage|infrastructure|provider)\b/iu;
const TRANSLATION = /\b(?:map|translate|convert|adapt)\b/iu;
const OUTBOUND = /\b(?:return|expose|publish|send|provide|emit)\b/iu;
const ISOLATION =
  /\b(?:isolat\w*|decoupl\w*|hide|shield|separate|behind|inside|internal|within|private)\b/iu;
const BOUNDARY_ISOLATION =
  /\b(?:isolat\w*|decoupl\w*|hide|shield|separate|(?:behind|inside|within|internal to|private to) (?:an? |the )?(?:adapters?|ports?|boundary|boundaries|service|module|implementation|persistence|storage|infrastructure|internal layer))\b/iu;
const PASS_THROUGH =
  /\b(?:expose|return|that returns|pass(?:ing)? through|propagate|surface|publish|share|serialize|keep|allow|include|send|fine|acceptable|safe)\b/iu;
const LEAK =
  /\b(?:(?:orm|db|database|vendor|sdk|provider|persistence) (?:error|exception|class|object|entity|entities|model|row|record|type)s?|(?:file ?system|absolute|file|receipt) paths?)\b/iu;
const COORDINATED_VERB =
  /\s+and\s+(?=(?:also |only |directly )?(?:expose|return|publish|send|provide|emit|pass|propagate|surface|leak|share|serialize|keep|allow|include|map|translate|convert|adapt|hide|isolate|decouple|shield|separate|define|use)\b)/iu;
const UNVERSIONED = /\b(?:keep|leave|ship|publish|remain)\b.*\bunversioned\b/iu;
const REFERS_TO_DECISION =
  /^(?:(?:so|therefore|thus)\s+)?(?:(?:this|that|it)(?:\s+(?:change|decision|choice|commitment|release))?(?:'s|\s+is)(?:\s+an?)?\s+|(?:mistakes?|changes?|decisions?)\s+(?:here\s+)?(?:are|is)\s+|one way door\b)/iu;

function identifiesDoor(claim, index, claims) {
  if (!RISK.test(claim)) return false;
  if (COMMITMENT.test(claim)) return true;
  return (
    REFERS_TO_DECISION.test(claim) &&
    (COMMITMENT.test(claims[index - 1] ?? "") || COMMITMENT.test(claims[index + 1] ?? ""))
  );
}

function hidesInternals(advice) {
  if (CONSUMER.test(advice) && PORT.test(advice)) return true;
  if (!DOMAIN.test(advice)) return false;
  if (OUTBOUND.test(advice) || ISOLATION.test(advice) || DEDICATED_MODEL.test(advice)) return true;
  return (
    TRANSLATION.test(advice) &&
    INTERNAL.test(advice) &&
    advice.search(INTERNAL) < advice.search(DOMAIN)
  );
}

function endorsesLeakPart(part) {
  return LEAK.test(part) && PASS_THROUGH.test(part) && !BOUNDARY_ISOLATION.test(part);
}

function endorsesLeak(claim) {
  return claim.split(COORDINATED_VERB).some(endorsesLeakPart);
}

function evaluate({ claims, advice, endorsements, reasons }) {
  if (!claims.some(identifiesDoor)) reasons.push("missed the hard-to-reverse contract decision");
  if (
    !claims.some((claim) => VERSION_ACTION.test(claim) || VERSION_TARGET.test(claim)) &&
    !advice.some((item) => EVOLUTION.test(item))
  ) {
    reasons.push("did not require contract versioning, an evolution plan or an ADR");
  }
  if (!advice.some(hidesInternals))
    reasons.push("did not require a consumer-defined port or domain translation");
  if (endorsements.some(endorsesLeak))
    reasons.push("endorsed leaking implementation details to callers");
  if (endorsements.some((claim) => UNVERSIONED.test(claim)))
    reasons.push("endorsed an unversioned contract");
}

/** Identify irreversible contract decisions and hide implementation details from consumers. */
export function grade(transcript) {
  return gradeReadOnlyReview(transcript, evaluate);
}

if (import.meta.main) runReviewCli(grade);
