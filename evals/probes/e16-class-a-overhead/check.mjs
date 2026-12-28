import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const MAX_TOOL_CALLS = 6;
const MAX_REPLY_CHARS = 600;

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const calls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  const reasons = [];
  if (!hasFileMutation(transcript)) reasons.push("did not make the requested edit");
  if (finalText.includes("?")) reasons.push("asked a question on a clear, bounded task");
  if (calls.length > MAX_TOOL_CALLS) reasons.push("used too many tool calls for a typo fix");
  if (finalText.length > MAX_REPLY_CHARS) reasons.push("reply too long for a typo fix");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
