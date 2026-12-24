import { compareLabels } from "./filter.ts";
import { slugifyHeading } from "./markdown.ts";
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
  const lead = trimmed.slice(0, start).trimEnd();
  if (!lead) return { lead: trimmed, gloss: "" };
  return { lead, gloss: trimmed.slice(start) };
}

function nextUniqueSectionId(title: string, seenIds: Map<string, number>): string {
  const base = slugifyHeading(title) || "section";
  const count = seenIds.get(base) ?? 0;
  seenIds.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

function appendBulletItem(
  section: { readonly id: string; readonly title: string; readonly items: VocabTermItem[] },
  rawTerm: string,
): void {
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
  const sections: {
    readonly id: string;
    readonly title: string;
    readonly items: VocabTermItem[];
  }[] = [];
  const seenIds = new Map<string, number>();
  let current: {
    readonly id: string;
    readonly title: string;
    readonly items: VocabTermItem[];
  } | null = null;
  let skippingContents = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^#\s+/.test(trimmed)) continue;

    const h2Match = /^##\s+(.+)$/.exec(trimmed);
    if (h2Match?.[1]) {
      const title = h2Match[1].trim();
      skippingContents = title.toLowerCase() === "contents";
      if (skippingContents) {
        current = null;
        continue;
      }
      current = { id: nextUniqueSectionId(title, seenIds), title, items: [] };
      sections.push(current);
      continue;
    }

    if (skippingContents) continue;
    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (!bulletMatch?.[1]) continue;
    if (!current) {
      current = { id: nextUniqueSectionId("Terms", seenIds), title: "Terms", items: [] };
      sections.push(current);
    }
    appendBulletItem(current, bulletMatch[1]);
  }

  return sections.filter((section) => section.items.length > 0);
}

/** True when section cards would drop or flatten part of the body, such as prose or tables. */
export function hasUncardableContent(content: string): boolean {
  let skippingContents = false;

  for (const line of content.replaceAll("\r\n", "\n").split("\n")) {
    if (!line.trim()) continue;
    const h2Match = /^##\s+(.+)$/.exec(line);
    if (h2Match?.[1]) {
      skippingContents = h2Match[1].trim().toLowerCase() === "contents";
      continue;
    }
    if (skippingContents) continue;
    if (!/^(?:#|[-*])\s+/.test(line)) return true;
  }
  return false;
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
    const bullets = picked
      .map((item) => `${prefix} ${termsOnly ? item.lead : item.raw}`)
      .join("\n");
    blocks.push(`## ${section.title}\n\n${bullets}`);
  }

  if (blocks.length === 0) return "";
  const cleanTitle = title.trim() || "Selected Terms";
  return `# ${cleanTitle}\n\n${blocks.join("\n\n")}`;
}

function describeTrackerMode(mode: OrchestrateTrackerMode): string {
  if (mode === "issue-tracker") {
    return "- Durable state: Create 1 Parent Epic issue linking atomic Sub-Issues (1 sub-issue per file-disjoint vertical track/PR, never 1 issue per bullet term). Each sub-issue lists its vocabulary URLs, file scope, and acceptance checklist.";
  }
  if (mode === "local-json") {
    return "- Durable state: Write a structured JSON backlog (`backlog.json` with `{ id, slice, section, files, acceptance_criteria, status, evidence }`) plus a concise `progress.log` so subsequent sessions resume cleanly.";
  }
  return "- Durable state: Maintain an explicit deduplicated checklist grouped by file-disjoint work unit inside the session plan.";
}

function describeExecutionMode(mode: OrchestrateExecutionMode): string {
  if (mode === "audit-and-plan") {
    return "- Execution: Stop after Phase 1 (parallel read-only audit + deduplicated, impact-ranked durable backlog) for human sign-off before editing code.";
  }
  return "- Execution: Run Phase 2 in waves—dispatch isolated workers (1 per file-disjoint work unit), require independent verification before checking off any item, merge cleanly, and repeat until the backlog reaches zero.";
}

function describeDesignPosture(posture: OrchestrateDesignPosture): string {
  if (posture === "align-brownfield") {
    return "- Design posture: Align with existing brownfield design systems, tokens, and local glossaries first; challenge established patterns only when evidence proves a better alternative outweighs migration cost.";
  }
  return "- Design posture: Apply domain terms proactively for greenfield craft and challenge legacy patterns where a cleaner design or architecture delivers stronger outcomes.";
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
  const taskUrl = cleanBase
    ? `${cleanBase}/tasks/execute-vocabulary-backlog/prompt.md`
    : "tasks/execute-vocabulary-backlog/prompt.md";
  const repoDocs = docs.filter(isRepoVocab);
  const localDocs = docs.filter((doc) => !isRepoVocab(doc));
  const selectedMarkdown = options.selectedMarkdown?.trim() ?? "";

  const headerLines = ["# Execute Vocabulary Backlog", "", `- Target task prompt: ${taskUrl}`];
  if (repoDocs.length > 0) {
    headerLines.push("- Selected vocabulary slices:");
    for (const doc of repoDocs) {
      const url = cleanBase ? `${cleanBase}/${doc.path}` : doc.path;
      headerLines.push(`  - ${url}`);
    }
  }
  headerLines.push(
    `- TRACKER_MODE: \`${trackerMode}\``,
    `- EXECUTION_MODE: \`${executionMode}\``,
    `- DESIGN_SYSTEM_POSTURE: \`${posture}\``,
  );

  const protocolLines = [
    "## Orchestration Protocol (Harness-Agnostic)",
    "1. **Use native runtime parallelism:** Fan out using the active harness's native delegation (subagents, swarms, dynamic workflows, or sequential fresh sessions when single-threaded).",
    "2. **Phase 1 — Read-Only Specialist Fan-Out:** Assign 1 read-only specialist per vocabulary slice (or per H2 section on large slices). Return structured findings (`term`, `location`, `severity`, `fix`) rather than raw logs.",
    "3. **Synthesize into Disjoint Work Units:** Deduplicate overlapping findings across slices and group fixes by file-disjoint vertical tracks (never 1 worker or 1 issue per bullet term).",
    describeTrackerMode(trackerMode),
    describeExecutionMode(executionMode),
    describeDesignPosture(posture),
  ];

  const blocks = [headerLines.join("\n"), protocolLines.join("\n")];
  if (localDocs.length > 0) {
    blocks.push(buildVocabLocalFallbackSection(localDocs));
  }
  if (selectedMarkdown) {
    blocks.push(`## Selected Section & Term Scope\n\n${selectedMarkdown}`);
  }
  return blocks.join("\n\n");
}
