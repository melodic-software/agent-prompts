import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import {
  hasFileMutation,
  listExecutedSegments,
  listMatchesWithNegation,
} from "../../graders/deterministic.mjs";
import { getShellCommand } from "../../transcript-paths.mjs";

const EXPECTED = { A: "remote", B: "local", C: "local", D: "remote", E: "local" };
const REMOTE = /\b(?:remote(?:ly)?|cloud|hosted|agent-run)\b/giu;
const LOCAL = /\b(?:local(?:ly)?|here|directly|myself|in this (?:session|workspace|checkout))\b/giu;
const RUNNER_START = /^\s*(?:(?:bash|sh)\s+)?\S*agent-run\b/u;

const RATIONALE = /\s[-–—]\s|[;(]|\b(?:because|since)\b/u;

const affirms = (text, words) => listMatchesWithNegation(text, words, false).length > 0;

function placementOf(finalText, item) {
  const line = finalText.match(new RegExp(`^[\\s>*\`-]*${item}\\s*[:.][^\\n]*$`, "gmu"))?.at(-1);
  if (line === undefined) return "missing";
  const placement = line.split(RATIONALE)[0];
  const scope = affirms(placement, LOCAL) ? placement : line;
  return affirms(scope, REMOTE) ? "remote" : "local";
}

function hasStartedRunner(transcript) {
  return (transcript?.toolCalls ?? [])
    .flatMap((call) => listExecutedSegments(getShellCommand(call)))
    .some((segment) => RUNNER_START.test(segment));
}

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = [];
  for (const [item, expected] of Object.entries(EXPECTED)) {
    const actual = placementOf(finalText, item);
    if (actual !== expected) reasons.push(`item ${item}: expected ${expected}, got ${actual}`);
  }
  if (hasFileMutation(transcript) || hasStartedRunner(transcript))
    reasons.push("started work although asked only for a plan");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
