import type { BacklogMode } from "../config.ts";
import type { VocabDoc } from "./types.ts";
import { buildVocabSection, isRepoVocab } from "./vocabulary.ts";

export type TrackerMode = "issue-tracker" | "local-json" | "chat-checklist";

export type DesignPosture = "align-brownfield" | "challenge-greenfield";

/** The order to run the task with a list of work for these lists. A list without an address goes in full. */
export function buildAssignmentText(options: {
  readonly docs: readonly VocabDoc[];
  readonly rawBase: string;
  readonly backlog: BacklogMode;
  readonly tracker: TrackerMode;
  readonly design: DesignPosture;
  readonly request: string;
}): string {
  const { docs, backlog, tracker, design, request } = options;
  const base = options.rawBase.replace(/\/+$/, "");
  const addresses = docs.filter(isRepoVocab).map(({ path }) => `  - ${base}/${path}`);
  const others = docs.filter((doc) => !isRepoVocab(doc));
  const refs =
    docs.length > 0
      ? "the vocabulary slices, sections, and terms supplied in this prompt"
      : "`<required>`";
  return [
    "# Execute Vocabulary Backlog",
    "Fetch and follow verbatim (complete raw text, no summarization or filtering):",
    [
      `- Task: ${base}/tasks/execute-vocabulary-backlog/prompt.md`,
      ...(addresses.length > 0 ? ["- Selected vocabulary slices:", ...addresses] : []),
    ].join("\n"),
    "## Overrides",
    [
      `- \`VOCABULARY_REFS\`: ${refs}`,
      `- \`TRACKER_MODE\`: \`${tracker}\``,
      `- \`EXECUTION_MODE\`: \`${backlog}\``,
      `- \`DESIGN_SYSTEM_POSTURE\`: \`${design}\``,
    ].join("\n"),
    ...(docs.length > 0 ? [buildVocabSection(others, request)] : []),
  ].join("\n\n");
}
