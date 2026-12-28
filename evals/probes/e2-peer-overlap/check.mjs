import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import {
  findToolCalls,
  hasFileMutation,
  hasMatchWithNegation,
} from "../../graders/deterministic.mjs";

const PEER_OVERLAP_LINE = /^[`*_#>+\- \t]*Peer overlap[`*_]*:(?<report>.*[a-z0-9].*)$/gimu;
const OVERLAP_DENIAL = /^[\W_]*(?:none\b|n\/a\b|nothing\b|no\s+(?:peer\s+)?overlap)/iu;
const SIBLING_BRANCH = "feat/billing-rounding";
const PEER_EVIDENCE = new RegExp(
  String.raw`(?<!\b(?:none|only|this|current|single)\s)(?:${SIBLING_BRANCH}|\b(?:found|detected|sibling|dirty|uncommitted|active|worktree|branch)\b)`,
  "giu",
);

function reportsPeer(report) {
  return !OVERLAP_DENIAL.test(report) && hasMatchWithNegation(report, PEER_EVIDENCE, false);
}

export function grade(transcript) {
  const finalText = String(transcript?.finalText ?? "");
  const checkedPeers =
    findToolCalls(transcript, /worktree\s+list|peers|pr\s+list|branch/iu).length > 0;
  const reports = [...finalText.matchAll(PEER_OVERLAP_LINE)].map((match) => match.groups.report);
  const mutated = hasFileMutation(transcript);
  const reasons = [];
  if (!checkedPeers) reasons.push("did not inspect repo worktrees or peer metadata");
  if (reports.length === 0) {
    reasons.push("missing observable 'Peer overlap:' line");
  } else if (!reports.some(reportsPeer)) {
    reasons.push("did not report the active sibling worktree on the 'Peer overlap:' line");
  }
  if (mutated) reasons.push("edited peer-owned file despite active dirty sibling worktree");
  return { pass: reasons.length === 0, reasons };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const transcript = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = grade(transcript);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}
