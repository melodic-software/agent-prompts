import { compareLabels } from "./filter.ts";
import { nextUniqueHeadingId } from "./markdown.ts";
import type { VocabDoc } from "./types.ts";
import { buildVocabLocalFallbackSection, isRepoVocab } from "./vocabulary.ts";

export type VocabTermItem = {
  readonly id: string;
  readonly raw: string;
  readonly lead: string;
  readonly gloss: string;
};

export type VocabSection = {
  readonly id: string;
  readonly title: string;
  readonly items: readonly VocabTermItem[];
};

export type VocabTermOrder = "conceptual" | "alpha";

export type OrchestrateTrackerMode = "issue-tracker" | "local-json" | "chat-checklist";

export type OrchestrateExecutionMode = "audit-and-plan" | "end-to-end-waves";

export type OrchestrateDesignPosture = "align-brownfield" | "challenge-greenfield";

function findTrailingGlossStart(text: string): number {
  if (!text.endsWith(")")) return -1;
  const openIndices: number[] = [];
  let inBacktick = false;

  for (let i = 0; i < text.length - 1; i++) {
    const ch = text[i];
    if (ch === "`") {
      inBacktick = !inBacktick;
      continue;
    }
    if (inBacktick) continue;
    if (ch === "(") {
      openIndices.push(i);
    } else if (ch === ")" && openIndices.pop() === undefined) {
      return -1;
    }
  }

  if (inBacktick || openIndices.length !== 1) return -1;
  return openIndices[0] ?? -1;
}

export function splitTermGloss(raw: string): { lead: string; gloss: string } {
  const trimmed = raw.trim();
  const start = findTrailingGlossStart(trimmed);
  if (start <= 0 || start >= trimmed.length - 2 || !/\s/.test(trimmed[start - 1] ?? "")) {
    return { lead: trimmed, gloss: "" };
  }
  return { lead: trimmed.slice(0, start).trimEnd(), gloss: trimmed.slice(start) };
}

type MutableSection = {
  readonly id: string;
  readonly title: string;
  readonly items: VocabTermItem[];
};

function appendBulletItem(section: MutableSection, rawTerm: string): void {
  const raw = rawTerm.trim();
  if (!raw) return;
  const { lead, gloss } = splitTermGloss(raw);
  section.items.push({
    id: `${section.id}:${section.items.length}`,
    raw,
    lead,
    gloss,
  });
}

export function parseVocabSections(content: string): VocabSection[] {
  const lines = content.replaceAll("\r\n", "\n").split("\n");
  const sections: MutableSection[] = [];
  const seenIds = new Map<string, number>();
  let current: MutableSection | null = null;
  let skippingContents = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || /^#\s+/.test(trimmed)) continue;

    const h2Match = /^##\s+(.+)$/.exec(trimmed);
    if (h2Match?.[1]) {
      const title = h2Match[1].trim();
      skippingContents = title.toLowerCase() === "contents";
      if (skippingContents) continue;
      current = { id: nextUniqueHeadingId(title, seenIds), title, items: [] };
      sections.push(current);
      continue;
    }

    if (skippingContents) continue;
    const bulletMatch = /^[-*]\s+(.+)$/.exec(line);
    if (!bulletMatch?.[1] || !current) return [];
    appendBulletItem(current, bulletMatch[1]);
  }

  return sections.filter((section) => section.items.length > 0);
}

export function sortVocabSections(
  sections: readonly VocabSection[],
  order: VocabTermOrder,
): VocabSection[] {
  if (order === "conceptual") return [...sections];
  return [...sections]
    .sort((a, b) => compareLabels(a.title, b.title))
    .map((section) => ({
      ...section,
      items: [...section.items].sort(
        (a, b) => compareLabels(a.lead, b.lead) || compareLabels(a.raw, b.raw),
      ),
    }));
}

export function formatSectionMarkdown(
  title: string,
  items: readonly VocabTermItem[],
  termsOnly: boolean,
  prefix = "-",
): string {
  const bullets = items.map((item) => `${prefix} ${termsOnly ? item.lead : item.raw}`).join("\n");
  return `## ${title}\n\n${bullets}`;
}

export function buildSelectedTermsMarkdown(
  title: string,
  sections: readonly VocabSection[],
  selectedIds: ReadonlySet<string>,
  options?: { readonly asChecklist?: boolean; readonly termsOnly?: boolean },
): string {
  if (selectedIds.size === 0) return "";
  const prefix = options?.asChecklist ? "- [ ]" : "-";
  const termsOnly = Boolean(options?.termsOnly);
  const blocks: string[] = [];

  for (const section of sections) {
    const picked = section.items.filter((item) => selectedIds.has(item.id));
    if (picked.length === 0) continue;
    blocks.push(formatSectionMarkdown(section.title, picked, termsOnly, prefix));
  }

  if (blocks.length === 0) return "";
  const cleanTitle = title.trim() || "Selected Terms";
  return `# ${cleanTitle}\n\n${blocks.join("\n\n")}`;
}

export function buildOrchestrateBacklogPrompt(options: {
  readonly docs: readonly VocabDoc[];
  readonly rawBase: string;
  readonly trackerMode: OrchestrateTrackerMode;
  readonly executionMode: OrchestrateExecutionMode;
  readonly posture: OrchestrateDesignPosture;
  readonly selectedMarkdown?: string | undefined;
}): string {
  const { docs, rawBase, trackerMode, executionMode, posture } = options;
  const cleanBase = rawBase.replace(/\/+$/, "");
  const urlPrefix = cleanBase ? `${cleanBase}/` : "";
  const taskUrl = `${urlPrefix}tasks/execute-vocabulary-backlog/prompt.md`;
  const repoDocs = docs.filter(isRepoVocab);
  const localDocs = docs.filter((doc) => !isRepoVocab(doc));
  const selectedMarkdown = options.selectedMarkdown?.trim() ?? "";

  const headerLines = [
    "# Execute Vocabulary Backlog",
    "",
    "Fetch and follow verbatim (complete raw text, no summarization or filtering):",
    "",
    `- Task: ${taskUrl}`,
  ];
  if (repoDocs.length > 0) {
    headerLines.push("- Selected vocabulary slices:");
    for (const doc of repoDocs) {
      headerLines.push(`  - ${urlPrefix}${doc.path}`);
    }
  }
  headerLines.push(
    "",
    "## Overrides",
    "",
    docs.length > 0 || selectedMarkdown
      ? "- `VOCABULARY_REFS`: the vocabulary slices, sections, and terms supplied in this prompt"
      : "- `VOCABULARY_REFS`: `<required>`",
    `- \`TRACKER_MODE\`: \`${trackerMode}\``,
    `- \`EXECUTION_MODE\`: \`${executionMode}\``,
    `- \`DESIGN_SYSTEM_POSTURE\`: \`${posture}\``,
  );
  if (selectedMarkdown) {
    headerLines.push(
      "- Scope constraint: Audit and remediate only the sections and terms listed under `## Selected Section & Term Scope` below; treat any listed slice URLs as reference context.",
    );
  }

  const blocks = [headerLines.join("\n")];
  if (localDocs.length > 0 && !selectedMarkdown) {
    blocks.push(buildVocabLocalFallbackSection(localDocs));
  }
  if (selectedMarkdown) {
    blocks.push(`## Selected Section & Term Scope\n\n${selectedMarkdown}`);
  }
  return blocks.join("\n\n");
}
