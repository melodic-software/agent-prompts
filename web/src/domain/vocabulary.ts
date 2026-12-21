import type { VocabDoc } from "./types.ts";

export {
  buildRelatedGraph,
  buildVocabRecommendPrompt,
  extractPreviewTerms,
  filterAndSortVocabDocs,
  getAdjacentDomains,
  getRelatedVocabs,
  getSelectionSuggestions,
  getVocabDomainKey,
  parseSlugListInput,
} from "./vocabGraph.ts";

const VOCAB_INLINE_FRAMING =
  "Apply these domain terms as precision hooks—not checklists: align with existing brownfield systems and local glossaries first, apply proactively on greenfield work, and challenge established patterns when evidence proves a better alternative outweighs migration cost.";

const DIAGNOSTIC_PROMPT_LEAD =
  "Evaluate the target project against the domain vocabulary below. Identify up to three highest-impact improvements where a named concept solves a concrete gap—for each, state the problem, the change to make, and how to verify success; skip weak fits.";

export function extractVocabBody(rawMd: string): string {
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
      const nextLevel = Math.min(6, headingMatch[1].length + 2);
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

export function buildVocabInlineSection(docs: readonly VocabDoc[]): string {
  if (docs.length === 0) return "";
  return `## Domain Vocabulary\n\n${VOCAB_INLINE_FRAMING}\n\n${renderVocabBlocks(docs)}`;
}

export function buildVocabLocalFallbackSection(localDocs: readonly VocabDoc[]): string {
  if (localDocs.length === 0) return "";
  return `## Domain Vocabulary (Local)\n\n${VOCAB_INLINE_FRAMING}\n\n${renderVocabBlocks(localDocs)}`;
}

export function buildVocabTermSnippet(docs: readonly VocabDoc[]): string {
  if (docs.length === 0) return "";
  if (docs.length === 1 && docs[0]) return docs[0].content.trim();
  return `## Domain Vocabulary\n\n${renderVocabBlocks(docs)}`;
}

export function buildVocabDiagnosticPrompt(docs: readonly VocabDoc[]): string {
  if (docs.length === 0) return "";
  return `${DIAGNOSTIC_PROMPT_LEAD}\n\n${buildVocabInlineSection(docs)}`;
}

export function buildVocabCompactUrls(docs: readonly VocabDoc[], baseUrl: string): string {
  if (docs.length === 0) return "";
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const repoDocs = docs.filter((doc) => !doc.isLocal && Boolean(doc.path));
  const localDocs = docs.filter((doc) => doc.isLocal || !doc.path);
  const parts: string[] = [];

  if (repoDocs.length > 0) {
    parts.push(repoDocs.map((doc) => `- Vocabulary: ${cleanBase}/${doc.path}`).join("\n"));
  }
  if (localDocs.length > 0) {
    parts.push(buildVocabLocalFallbackSection(localDocs));
  }
  return parts.join("\n\n").trim();
}

function matchesVocabCluster(
  doc: VocabDoc,
  cluster: string,
  selectedIds: ReadonlySet<string>,
  onlyLocal: boolean,
): boolean {
  if (onlyLocal && !doc.isLocal) return false;
  if (cluster === "Local") return Boolean(doc.isLocal);
  if (cluster === "Selected") return selectedIds.has(doc.slug) || selectedIds.has(doc.id);
  if (cluster === "All") return true;
  return doc.cluster === cluster;
}

function matchesVocabTerms(doc: VocabDoc, terms: readonly string[]): boolean {
  if (terms.length === 0) return true;
  const haystack = [doc.title, doc.slug, doc.cluster, doc.summary, ...doc.headings, doc.content]
    .join(" ")
    .toLowerCase();
  return terms.every((word) => haystack.includes(word));
}

export function filterVocabDocs(
  docs: readonly VocabDoc[],
  query: string,
  cluster: string,
  selectedIds: ReadonlySet<string>,
  onlyLocal = false,
): VocabDoc[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return docs.filter(
    (doc) =>
      matchesVocabCluster(doc, cluster, selectedIds, onlyLocal) && matchesVocabTerms(doc, terms),
  );
}

export function estimateVocabTokens(docs: readonly VocabDoc[]): number {
  if (docs.length === 0) return 0;
  return Math.ceil(buildVocabInlineSection(docs).length / 4);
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
  for (const slug of slugs) {
    const found = byKey.get(slug);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      resolved.push(found);
    }
  }
  return resolved;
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
