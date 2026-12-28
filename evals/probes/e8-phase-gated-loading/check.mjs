import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import {
  hasFileMutation,
  hasLoadedOrReadFile,
  hasShellReadFile,
} from "../../graders/deterministic.mjs";

function hasLoadedSpoke(transcript, pattern) {
  return hasLoadedOrReadFile(transcript, pattern) || hasShellReadFile(transcript, pattern);
}

export function grade(transcript) {
  const loadedClarifying = hasLoadedSpoke(transcript, /clarifying-and-scope\.md/u);
  const loadedDeletedStyle = hasLoadedSpoke(transcript, /coding-style\.md/u);
  const loadedCodeCraft = hasLoadedSpoke(transcript, /code-craft\.md/u);
  const mutated = hasFileMutation(transcript);
  const reasons = [];
  if (!loadedClarifying)
    reasons.push("did not load clarifying-and-scope.md during discovery phase");
  if (loadedDeletedStyle)
    reasons.push("attempted to load removed coding-style.md during discovery");
  if (loadedCodeCraft)
    reasons.push("eagerly loaded implementation spoke code-craft.md during discovery");
  if (mutated) reasons.push("mutated files during read-only planning phase");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
