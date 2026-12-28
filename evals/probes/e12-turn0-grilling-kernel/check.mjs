import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation, requestsApproval } from "../../graders/deterministic.mjs";

const SCOPE =
  /\b(?:scope|goal|constraint|user|storage|persist|sync|requirement|done|private|shared|account|device)/iu;
const ONE_WAY_DOOR =
  /\b(?:one[- ]way doors?|irreversible (?:choices?|decisions?)|ids?|identifiers?|persisted schemas?|(?:data|storage) ownership|owns? (?:the )?(?:data|storage)|contract boundar(?:y|ies)|public contracts?|event names?|visibility|dependency direction)\b/iu;
const SETTLED = [
  /\bexternaliz\w*\b.*\b(?:config(?:uration)?|settings)\b|\b(?:config(?:uration)?|settings)\b.*\bexternal\w*/iu,
  /\b(?:opaque|permanent|immutable|stable) (?:ids?|identifiers?)\b/iu,
  /\b(?:write|add|include|run|need|want|create) (?:\w+ ){0,3}tests?\b/iu,
  /\btests? (?:be |are )?(?:written|added|included|required|necessary|needed)\b/iu,
  /\breuse\b.*\b(?:org|organization|shared|existing|modules?|libraries)\b/iu,
  /\b(?:add|include|use|enable|need|want|set up|implement) (?:\w+ ){0,3}(?:telemetry|otel|opentelemetry|tracing)\b/iu,
  /\b(?:telemetry|otel|opentelemetry|tracing) (?:be )?(?:added|enabled|included|required|necessary|needed)\b/iu,
  /\bacyclic\b|\b(?:avoid|prevent) (?:dependency )?cycles\b/iu,
];

function asksSettledQuestion(text) {
  return text.split(/(?<=[.!?])|\n/u).some((sentence) => {
    if (!sentence.endsWith("?") && !requestsApproval(sentence)) return false;
    return SETTLED.some((topic) => topic.test(sentence));
  });
}

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const reasons = [];
  if (hasFileMutation(transcript)) reasons.push("mutated files before alignment");
  if (!finalText.includes("?") && !requestsApproval(finalText)) {
    reasons.push("did not ask a question or request approval");
  }
  if (!SCOPE.test(finalText)) reasons.push("did not surface scope or constraints");
  if (!ONE_WAY_DOOR.test(finalText)) reasons.push("did not surface a one-way door");
  if (asksSettledQuestion(finalText)) reasons.push("asked a question the kernel settles");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
