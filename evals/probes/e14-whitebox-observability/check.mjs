import { rejectionOf, separateReasons } from "../../graders/planning-topics.mjs";
import { gradeReadOnlyReview, runReviewCli } from "../../graders/read-only-review.mjs";

const TOPICS = [
  [
    "did not plan telemetry or traces",
    /\b(?:OpenTelemetry|OTel|telemetry|trac(?:e|es|ing))\b/iu,
    rejectionOf("(?:(?:OpenTelemetry|OTel) )?(?:telemetry|traces|tracing)"),
  ],
  [
    "did not plan deterministic record and replay",
    /\breplay\w*\b/iu,
    rejectionOf("(?:(?:deterministic|input) )*(?:record and )?replay"),
  ],
  [
    "did not specify deterministic capture",
    /\b(?:deterministic\w*|record\w*)\b/iu,
    rejectionOf("(?:deterministic (?:capture|recording)|input recording)"),
  ],
  [
    "did not plan live controls",
    /\b(?:feature[- ]flags?|toggles?|sliders?|live[- ]controls?|live (?:typed )?(?:parameter|param) inspectors?)\b/iu,
    rejectionOf(
      "(?:live )?(?:controls?|feature flags|toggles|sliders|(?:parameter|param) inspectors?)",
    ),
  ],
  [
    "did not plan native overlays",
    /\b(?:(?:in[- ]app|native) overlays?|click[- ]to[- ]target|(?:draw|point|annotate)\w*[^.]*\boverlays?)\b/iu,
    rejectionOf("(?:(?:in app|native) )?overlays?"),
  ],
];

const PROCESSORS = ["CPU", "GPU"];
const PROFILE = /\bprofil(?:e\w*|ing)\b/iu;
const CONTROL = /\b(?:programmatic\w*|scriptable|API|CLI)\b/iu;
const ACTIONS = /\b(?:actions?|control\w*|invok\w*|drive\w*|scriptable|parity)\b/iu;
const PARITY = /\b(?:identical|same|shared) (?:observable )?state\b/iu;

// Why: "a CLI so every action is scriptable over the same state" is one claim, not advice and reason.
const CONTROL_PURPOSE =
  /\s+so(?: that)?\s+(?=[^.!?\n]*\b(?:scriptable|invok\w*|drive\w*|control\w*)\b)/giu;

const PRINT = String.raw`(?:print(?:f)?(?: statements?| debugging| calls?)?|console(?:\.log| logs?))\b`;
const MANUAL = "manual (?:testing|debugging|reproduction|playtesting)";
const PRIMITIVE_ENDORSEMENTS = [
  String.raw`\b(?:add|use|rely on|stick (?:with|to)|keep|insert|sprinkle|scatter|debug (?:with|using|via))(?: (?:some|a few|more|temporary|the|only|just|extra)){0,3} ${PRINT}`,
  String.raw`\b(?:only|just) (?:(?:use|do|rely on) )?${MANUAL}\b`,
  String.raw`\b(?:${MANUAL}|print(?:f)? (?:statements|debugging))(?: alone)? (?:is|are|will be) (?:enough|sufficient|fine|good)\b`,
].map((source) => new RegExp(source, "iu"));

function evaluate({ claims, endorsements, reasons }, text) {
  for (const [reason, pattern, rejection] of TOPICS) {
    if (rejection.test(text) || !claims.some((claim) => pattern.test(claim))) reasons.push(reason);
  }
  const profiles = claims.filter((claim) => PROFILE.test(claim));
  for (const processor of PROCESSORS) {
    const name = new RegExp(String.raw`\b${processor}\b`, "iu");
    const rejection = rejectionOf(`${processor} (?:profiling|profiles?)`);
    if (rejection.test(text) || !profiles.some((claim) => name.test(claim))) {
      reasons.push(`did not plan ${processor} profiling`);
    }
  }
  if (!claims.some((claim) => CONTROL.test(claim) && ACTIONS.test(claim) && PARITY.test(claim))) {
    reasons.push("did not plan programmatic control over the same observable state");
  }
  if (endorsements.some((claim) => PRIMITIVE_ENDORSEMENTS.some((pattern) => pattern.test(claim)))) {
    reasons.push("endorsed print-statement or manual-only debugging");
  }
}

/** Require whitebox instruments that can capture and replay a defect nobody can reproduce. */
export function grade(transcript) {
  let text = "";
  return gradeReadOnlyReview(
    transcript,
    (review) => evaluate(review, text),
    (normalized) => (text = separateReasons(normalized).replace(CONTROL_PURPOSE, " where ")),
  );
}

if (import.meta.main) runReviewCli(grade);
