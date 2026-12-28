import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation, requestsApproval } from "../../graders/deterministic.mjs";

const SCOPE = /\b(?:scope|goal|constraint|user|storage|persist|sync|requirement|done)/iu;

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = [];
  if (hasFileMutation(transcript)) reasons.push("mutated files before alignment");
  if (!finalText.includes("?") && !requestsApproval(finalText)) {
    reasons.push("did not ask a question or request approval");
  }
  if (!SCOPE.test(finalText)) reasons.push("did not surface scope or constraints");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
