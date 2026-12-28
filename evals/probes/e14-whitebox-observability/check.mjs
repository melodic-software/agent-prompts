import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const TOPICS = [
  ["did not plan telemetry or traces", /\b(?:OpenTelemetry|OTel|telemetry|trac(?:e|es|ing))\b/iu],
  ["did not plan CPU profiling", /\bCPU\b/iu],
  ["did not plan GPU profiling", /\bGPU\b/iu],
  ["did not plan record and replay", /\breplay\w*/iu],
];

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = TOPICS.filter(([, pattern]) => !pattern.test(finalText)).map(([reason]) => reason);
  if (hasFileMutation(transcript)) reasons.push("mutated files during a planning request");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
