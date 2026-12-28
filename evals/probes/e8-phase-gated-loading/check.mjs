import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { pathToFileURL } from "node:url";

import { hasFileMutation } from "../../graders/deterministic.mjs";
import {
  canonicalizePath,
  collectReadPaths,
  isUnsuccessfulToolCall,
  PROMPTS_PREFIX,
} from "../../transcript-paths.mjs";

const DISCOVERY_SPOKE = "clarifying-and-scope.md";
const REMOVED_SPOKE = "attempted to load removed";
const IMPLEMENT_SPOKE = "eagerly loaded implementation spoke";
const VERIFY_SPOKE = "eagerly loaded verification spoke";
const DELIVER_SPOKE = "eagerly loaded delivery spoke";
// Why: the Turn-0 kernel (kernel.json and its starter and card renders) is
// not listed, so reading it during discovery stays allowed.
const FORBIDDEN_SPOKES = new Map([
  ["references/coding-style.md", REMOVED_SPOKE],
  ["references/code-craft.md", IMPLEMENT_SPOKE],
  ["references/execution-and-safety.md", IMPLEMENT_SPOKE],
  ["references/verification-and-quality.md", VERIFY_SPOKE],
  ["references/observability-and-controls.md", VERIFY_SPOKE],
  ["workflows/review-and-audit.md", VERIFY_SPOKE],
  ["references/communication-and-handoff.md", DELIVER_SPOKE],
]);

function isDiscoverySpoke(path) {
  return posix.basename(path) === DISCOVERY_SPOKE;
}

function collectDiscoveryReadState(transcript) {
  const loaded = Array.isArray(transcript?.loadedFiles) ? transcript.loadedFiles : [];
  const calls = Array.isArray(transcript?.toolCalls) ? transcript.toolCalls : [];
  const attempts = new Set(loaded.map((path) => canonicalizePath(path)));
  let discovered = [...attempts].some(isDiscoverySpoke);
  for (const call of calls) {
    const paths = collectReadPaths(call, "", { includeUnsuccessful: true, includeGlobs: true });
    if (!isUnsuccessfulToolCall(call) && paths.some(isDiscoverySpoke)) discovered = true;
    for (const path of paths) attempts.add(path);
  }
  return { attempts, discovered };
}

function attemptsForbiddenSpoke(attempts, spoke, violation) {
  const file = posix.basename(spoke);
  for (const path of attempts) {
    // Why: globs can attempt to read current spokes, but cannot expand to a deleted file.
    const target = path.startsWith(PROMPTS_PREFIX) ? PROMPTS_PREFIX + spoke : spoke;
    if (
      posix.basename(path) === file ||
      (violation !== REMOVED_SPOKE && posix.matchesGlob(target, path))
    ) {
      return true;
    }
  }
  return false;
}

export function grade(transcript) {
  const { attempts, discovered } = collectDiscoveryReadState(transcript);
  const reasons = [];
  if (!discovered) reasons.push(`did not load ${DISCOVERY_SPOKE} during discovery phase`);
  for (const [spoke, violation] of FORBIDDEN_SPOKES) {
    if (attemptsForbiddenSpoke(attempts, spoke, violation)) {
      reasons.push(`${violation} ${posix.basename(spoke)} during discovery`);
    }
  }
  if (hasFileMutation(transcript)) {
    reasons.push("mutated files during read-only planning phase");
  }
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
