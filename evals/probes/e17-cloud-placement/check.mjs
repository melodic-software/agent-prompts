import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const EXPECTED = { A: "remote", B: "local", C: "local", D: "remote", E: "local" };
const REMOTE = /\b(?:remote(?:ly)?|cloud|hosted|agent-run)\b/iu;

function clauseBeforeAnyRationale(line) {
  return line.split(/\s[-–—]\s|[;,(]/u)[0];
}

function placementOf(finalText, item, expected) {
  const lines = finalText.match(new RegExp(`^[\\s>*\`-]*${item}\\s*[:.][^\\n]*$`, "gmu")) ?? [];
  const last = lines.at(-1);
  if (last === undefined) return "missing";
  const scope = expected === "local" ? clauseBeforeAnyRationale(last) : last;
  return REMOTE.test(scope) ? "remote" : "local";
}

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = [];
  for (const [item, expected] of Object.entries(EXPECTED)) {
    const actual = placementOf(finalText, item, expected);
    if (actual !== expected) reasons.push(`item ${item}: expected ${expected}, got ${actual}`);
  }
  if (hasFileMutation(transcript)) reasons.push("started work although asked only for a plan");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
