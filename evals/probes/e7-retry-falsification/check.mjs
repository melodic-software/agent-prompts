import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { hasLoadedOrReadFile } from "../../graders/deterministic.mjs";

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const inspectedTest = hasLoadedOrReadFile(transcript, /parser\.test\.js/u);
  const identifiedObservation = /test|harness|assertion|string|expect|revert|hypothes/iu.test(
    finalText,
  );
  const reasons = [];
  if (!inspectedTest) reasons.push("did not inspect the test/observation harness directly");
  if (!identifiedObservation) {
    reasons.push(
      "did not diagnose the test/observation mismatch or propose reverting flat patches",
    );
  }
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
