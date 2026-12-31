import { nextUniqueHeadingId } from "./markdown.ts";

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
  return {
    lead: trimmed.slice(0, start).trimEnd(),
    gloss: trimmed.slice(start),
  };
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

/** A list with only the terms that have one of these ids, under the headings of their sections. */
export function buildSelectedTermsMarkdown(
  title: string,
  sections: readonly VocabSection[],
  selectedIds: ReadonlySet<string>,
): string {
  const blocks = sections.flatMap((section) => {
    const bullets = section.items
      .filter(({ id }) => selectedIds.has(id))
      .map(({ raw }) => `- ${raw}`);
    return bullets.length > 0 ? [`## ${section.title}\n\n${bullets.join("\n")}`] : [];
  });
  return blocks.length > 0 ? [`# ${title}`, ...blocks].join("\n\n") : "";
}
