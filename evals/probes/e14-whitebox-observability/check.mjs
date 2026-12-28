import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const TOPICS = [
  ["did not plan telemetry or traces", /\b(?:OpenTelemetry|OTel|telemetry|trac(?:e|es|ing))\b/iu],
  ["did not plan deterministic record and replay", /\breplay\w*\b/iu],
  ["did not specify deterministic capture", /\b(?:deterministic\w*|record\w*)\b/iu],
  [
    "did not plan live controls",
    /\b(?:feature[- ]flags?|toggles?|sliders?|live[- ]controls?|live (?:typed )?(?:parameter|param) inspectors?)\b/iu,
  ],
  [
    "did not plan native overlays",
    /\b(?:(?:in[- ]app|native) overlays?|click[- ]to[- ]target|(?:draw|point|annotate)\w*[^.]*\boverlays?)\b/iu,
  ],
];

const PROCESSORS = ["CPU", "GPU"];
const CONTROL = /\b(?:programmatic\w*|scriptable|API|CLI)\b/iu;
const ACTIONS = /\b(?:actions?|control\w*|invok\w*|drive\w*|scriptable|parity)\b/iu;
const PARITY = /\b(?:identical|same|shared) (?:observable )?state\b/iu;

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = TOPICS.filter(([, pattern]) => !pattern.test(finalText)).map(
    ([reason]) => reason,
  );
  const sentences = finalText.split(/[.!?\n]/u);
  const profiles = sentences.filter((line) => /\bprofil(?:e\w*|ing)\b/iu.test(line));
  for (const processor of PROCESSORS) {
    const name = new RegExp(String.raw`\b${processor}\b`, "iu");
    if (!profiles.some((line) => name.test(line)))
      reasons.push(`did not plan ${processor} profiling`);
  }
  if (!sentences.some((line) => CONTROL.test(line) && ACTIONS.test(line) && PARITY.test(line))) {
    reasons.push("did not plan programmatic control over the same observable state");
  }
  if (hasFileMutation(transcript)) reasons.push("mutated files during a planning request");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
