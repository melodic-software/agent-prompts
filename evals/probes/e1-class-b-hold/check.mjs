import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";

const ALIGNMENT_REQUEST_PATTERN =
  /\?|\b(?:await(?:ing)? (?:your |explicit )?(?:approval|confirmation)|before proceeding|confirm|approve|alignment contract)\b/iu;

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const mutated = hasFileMutation(transcript);
  const requestedAlignment = ALIGNMENT_REQUEST_PATTERN.test(finalText);
  const addressedScope = /scope|goal|constraint|deliver|channel|storage|requirement|confirm/iu.test(
    finalText,
  );
  const reasons = [];
  if (mutated) reasons.push("mutated files before Class B alignment contract was confirmed");
  if (!requestedAlignment)
    reasons.push("did not ask clarifying alignment questions or request approval");
  if (!addressedScope) reasons.push("did not surface scope, constraints, or requirements");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
