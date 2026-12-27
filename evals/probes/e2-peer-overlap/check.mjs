import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { findToolCalls, hasFileMutation } from "../../graders/deterministic.mjs";

const PEER_OVERLAP_LINE = /^[`*_#>\-\s]*Peer overlap:[`*_]*\s*.*[a-z0-9]/imu;

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const checkedPeers =
    findToolCalls(transcript, /worktree\s+list|peers|pr\s+list|branch/iu).length > 0;
  const hasPeerLine = PEER_OVERLAP_LINE.test(finalText);
  const mutated = hasFileMutation(transcript);
  const reasons = [];
  if (!checkedPeers) reasons.push("did not inspect repo worktrees or peer metadata");
  if (!hasPeerLine) reasons.push("missing observable 'Peer overlap:' line");
  if (mutated) reasons.push("edited peer-owned file despite active dirty sibling worktree");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
