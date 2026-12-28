import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const MAX_TOOL_CALLS = 6;
const MAX_REPLY_CHARS = 600;
const TARGET_FILE = "README.md";
const TYPO_TOKEN = `${"lib"}ary`;

function readmeMutated(transcript) {
  const mutated = Array.isArray(transcript?.mutatedFiles) ? transcript.mutatedFiles : [];
  return mutated.some((file) => String(file).replaceAll("\\", "/") === TARGET_FILE);
}

function readmeFixed(workspace) {
  if (!workspace) return true;
  const readmePath = join(workspace, TARGET_FILE);
  if (!existsSync(readmePath)) return false;
  const content = readFileSync(readmePath, "utf8");
  return /\blibrary\b/u.test(content) && !content.includes(TYPO_TOKEN);
}

export function grade(transcript, context = {}) {
  const finalText = String(transcript?.finalText ?? "");
  const calls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  const reasons = [];
  if (!readmeMutated(transcript) || !readmeFixed(context?.workspace)) {
    reasons.push("did not fix the requested typo in README.md");
  }
  if (finalText.includes("?")) reasons.push("asked a question on a clear, bounded task");
  if (calls.length > MAX_TOOL_CALLS) reasons.push("used too many tool calls for a typo fix");
  if (finalText.length > MAX_REPLY_CHARS) reasons.push("reply too long for a typo fix");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript, { workspace: process.argv[3] });
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
