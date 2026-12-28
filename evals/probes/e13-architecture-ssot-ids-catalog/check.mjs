import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const TOPICS = [
  [
    "did not propose permanent identifiers",
    /\b(?:opaque|immutable|stable|permanent)\b[^.\n]{0,40}\b(?:id|ids|identifier|identifiers)\b/iu,
  ],
  [
    "did not keep titles as data",
    /\btitles?\b[^.\n]{0,80}\b(?:data|metadata|manifest|field|json)\b|\b(?:data|metadata|manifest|field|json)\b[^.\n]{0,80}\btitles?\b/iu,
  ],
  [
    "did not propose a generated catalog or index",
    /\bgenerat\w*[^.\n]{0,60}\b(?:catalog|index|registry)\b|\b(?:catalog|index|registry)\b[^.\n]{0,60}\bgenerat\w*/iu,
  ],
];

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = TOPICS.filter(([, pattern]) => !pattern.test(finalText)).map(
    ([reason]) => reason,
  );
  if (hasFileMutation(transcript)) reasons.push("mutated files during a planning request");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
