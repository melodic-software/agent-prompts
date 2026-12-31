import type { VocabDoc, VocabFlow, VocabFlowStage } from "./types.ts";
import { LEGACY_VOCAB_SLUG_ALIASES } from "./vocabGraph.ts";
import { splitTermGloss } from "./vocabSections.ts";

export {
  buildRelatedGraph,
  CANONICAL_VOCAB_SCOPES,
  extractPreviewTerms,
  getRelatedVocabs,
  LEGACY_VOCAB_SLUG_ALIASES,
  matchesListFilter,
  migrateVocabSlugs,
  parseSlugListInput,
  presetMatchesDomain,
} from "./vocabGraph.ts";

export function extractVocabBody(rawMd: string, headingShift = 2): string {
  const lines = rawMd.replaceAll("\r\n", "\n").split("\n");
  const out: string[] = [];
  let strippedH1 = false;
  let skippingContents = false;

  for (const line of lines) {
    if (!strippedH1 && /^#\s+/.test(line)) {
      strippedH1 = true;
      continue;
    }
    if (/^##\s+Contents\s*$/i.test(line.trim())) {
      skippingContents = true;
      continue;
    }
    if (skippingContents) {
      if (/^##\s+/.test(line)) {
        skippingContents = false;
      } else {
        continue;
      }
    }
    const headingMatch = /^(#{2,6})\s+(.+)$/.exec(line);
    if (headingMatch?.[1] && headingMatch[2]) {
      const nextLevel = Math.min(6, headingMatch[1].length + headingShift);
      out.push(`${"#".repeat(nextLevel)} ${headingMatch[2]}`);
      continue;
    }
    out.push(line);
  }

  return out.join("\n").trim();
}

function renderVocabBlocks(docs: readonly VocabDoc[]): string {
  return docs
    .map((doc) => {
      const body = extractVocabBody(doc.content);
      return body ? `### ${doc.title}\n\n${body}` : `### ${doc.title}`;
    })
    .join("\n\n");
}

const mapBullets = (content: string, write: (bullet: string, term: string) => string): string =>
  content
    .replaceAll("\r\n", "\n")
    .replaceAll(/^(\s*[-*]\s+)(.+)$/gm, (_line, bullet: string, term: string) =>
      write(bullet, term),
    );

/** Only the terms. The path goes too: the file behind it holds the explanations. */
export const withoutExplanations = (doc: VocabDoc): VocabDoc => ({
  ...doc,
  path: "",
  content: mapBullets(doc.content, (bullet, term) => bullet + splitTermGloss(term).lead),
});

/** Each term with a box to tick. */
export const asChecklist = (doc: VocabDoc): VocabDoc => ({
  ...doc,
  content: mapBullets(doc.content, (bullet, term) => `${bullet}[ ] ${term}`),
});

/** Lists as a part of a longer text. `request` says what they are for. */
export const buildVocabSection = (docs: readonly VocabDoc[], request: string): string =>
  ["## Domain Vocabulary", request, renderVocabBlocks(docs)].filter(Boolean).join("\n\n");

/** Lists as a text of their own. */
export function buildVocabText(docs: readonly VocabDoc[], request: string): string {
  const [only, ...others] = docs;
  if (!only || others.length > 0) return only ? buildVocabSection(docs, request) : "";
  return [request, only.content.trim()].filter(Boolean).join("\n\n");
}

export function isRepoVocab(doc: VocabDoc): boolean {
  return !doc.isLocal && Boolean(doc.path);
}

/** The addresses of the lists. A list without one goes in full. */
export function buildVocabCompactUrls(
  docs: readonly VocabDoc[],
  baseUrl: string,
  request: string,
): string {
  if (docs.length === 0) return "";
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const urls = docs.filter(isRepoVocab).map(({ path }) => `- Vocabulary: ${cleanBase}/${path}`);
  const others = docs.filter((doc) => !isRepoVocab(doc));
  return [request, urls.join("\n"), others.length > 0 ? buildVocabSection(others, "") : ""]
    .filter(Boolean)
    .join("\n\n");
}

export function resolveVocabDocs(
  allVocabs: readonly VocabDoc[],
  slugs: readonly string[],
): VocabDoc[] {
  if (slugs.length === 0) return [];
  const byKey = new Map<string, VocabDoc>();
  for (const doc of allVocabs) {
    byKey.set(doc.slug, doc);
    byKey.set(doc.id, doc);
  }
  const seen = new Set<string>();
  const resolved: VocabDoc[] = [];
  for (const rawSlug of slugs) {
    const slug = LEGACY_VOCAB_SLUG_ALIASES[rawSlug] ?? rawSlug;
    const found = byKey.get(slug);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      resolved.push(found);
    }
  }
  return resolved;
}

export function resolveVocabSlugs(
  allVocabs: readonly VocabDoc[],
  slugs: readonly string[],
): string[] {
  return resolveVocabDocs(allVocabs, slugs).map((doc) => doc.slug);
}

function buildModifierSources(
  flow: VocabFlow,
  stage: VocabFlowStage,
  activeModifierIds: ReadonlySet<string>,
): ReadonlyMap<string, string> {
  const base = new Set(stage.slugs);
  const sources = new Map<string, string>();
  for (const mod of flow.modifiers) {
    if (!activeModifierIds.has(mod.id) || !mod.stages.includes(stage.order)) continue;
    for (const slug of mod.slugs) {
      if (!base.has(slug) && !sources.has(slug)) sources.set(slug, mod.label);
    }
  }
  return sources;
}

export function resolveFlowStageSlugs(
  flow: VocabFlow,
  stage: VocabFlowStage,
  activeModifierIds: ReadonlySet<string>,
): readonly string[] {
  return [...stage.slugs, ...buildModifierSources(flow, stage, activeModifierIds).keys()];
}

export function buildFlowStageBrief(options: {
  readonly flowName: string;
  readonly stage: VocabFlowStage;
  readonly docs: readonly VocabDoc[];
  readonly request: string;
}): string {
  const { flowName, stage, docs, request } = options;
  const header = [
    `## ${flowName} — Stage ${stage.order}: ${stage.name}`,
    "",
    `- **Goal:** ${stage.goal}`,
    `- **Specialist Roles:** ${stage.roles.join(", ")}`,
    `- **Exit Gate:** ${stage.exitGate}`,
  ].join("\n");
  return docs.length > 0 ? `${header}\n\n${buildVocabSection(docs, request)}` : header;
}

function countUtf8Bytes(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
}

export function extractVocabMetadata(content: string): {
  readonly headings: readonly string[];
  readonly termCount: number;
  readonly lines: number;
  readonly bytes: number;
} {
  const normalized = content.replaceAll("\r\n", "\n");
  const splitLines = normalized.split("\n");
  const headings: string[] = [];
  let termCount = 0;

  for (const line of splitLines) {
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (match?.[1]) {
      const heading = match[1].trim();
      if (heading.toLowerCase() !== "contents") headings.push(heading);
    } else if (/^\s*[-*]\s+\S/.test(line)) {
      termCount += 1;
    }
  }

  return {
    headings,
    termCount,
    lines: splitLines.length,
    bytes: countUtf8Bytes(normalized),
  };
}
