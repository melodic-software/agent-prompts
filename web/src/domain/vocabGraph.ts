import { VOCAB_SCOPES } from "../taxonomy.ts";
import type { ListFilter } from "./addresses.ts";
import type { VocabDoc, VocabPreset } from "./types.ts";

export const CANONICAL_VOCAB_SCOPES: readonly string[] = VOCAB_SCOPES;

export const LEGACY_VOCAB_SLUG_ALIASES: Readonly<Record<string, string>> = {
  "card-deckbuilding": "card-mechanics",
};

const REMOVED_VOCAB_SLUGS: ReadonlySet<string> = new Set(["game-genres", "survival-mechanics"]);

export function migrateVocabSlugs(
  slugs: readonly string[],
  validSlugs?: ReadonlySet<string>,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of slugs) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const mapped = LEGACY_VOCAB_SLUG_ALIASES[trimmed] ?? trimmed;
    if (REMOVED_VOCAB_SLUGS.has(mapped)) continue;
    if (validSlugs && !validSlugs.has(mapped)) continue;
    if (seen.has(mapped)) continue;
    seen.add(mapped);
    out.push(mapped);
  }
  return out;
}

export function extractPreviewTerms(content: string, limit = 6): readonly string[] {
  const preview: string[] = [];
  let skippingContents = false;
  for (const line of content.replaceAll("\r\n", "\n").split("\n")) {
    const trimmed = line.trim();
    const headingMatch = /^##\s+(.+)$/.exec(trimmed);
    if (headingMatch?.[1]) {
      skippingContents = headingMatch[1].trim().toLowerCase() === "contents";
      continue;
    }
    if (skippingContents) continue;
    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (bulletMatch?.[1]) {
      preview.push(bulletMatch[1].trim());
      if (preview.length >= limit) break;
    }
  }
  return preview;
}

export function presetMatchesDomain(
  preset: VocabPreset,
  domainSlug: string,
  vocabBySlug: ReadonlyMap<string, VocabDoc>,
): boolean {
  if (!domainSlug || domainSlug === "all") return true;
  if (preset.domainSlug === domainSlug) return true;
  return preset.slugs.some((slug) => vocabBySlug.get(slug)?.domainSlug === domainSlug);
}

export function buildRelatedGraph(
  docs: readonly VocabDoc[],
): ReadonlyMap<string, ReadonlySet<string>> {
  const known = new Set(docs.map((d) => d.slug));
  const graph = new Map<string, Set<string>>();
  for (const doc of docs) {
    graph.set(doc.slug, new Set());
  }
  for (const doc of docs) {
    const sourceSet = graph.get(doc.slug);
    for (const rel of doc.related ?? []) {
      if (rel === doc.slug || !known.has(rel)) continue;
      sourceSet?.add(rel);
      graph.get(rel)?.add(doc.slug);
    }
  }
  return graph;
}

export function getRelatedVocabs(
  slug: string,
  docs: readonly VocabDoc[],
  graph: ReadonlyMap<string, ReadonlySet<string>>,
  vocabBySlug?: ReadonlyMap<string, VocabDoc>,
): {
  readonly sameDomain: readonly VocabDoc[];
  readonly crossDomain: readonly VocabDoc[];
} {
  const bySlug = vocabBySlug ?? new Map(docs.map((d) => [d.slug, d]));
  const source = bySlug.get(slug);
  const neighborSlugs = graph.get(slug);
  if (!source || !neighborSlugs || neighborSlugs.size === 0) {
    return { sameDomain: [], crossDomain: [] };
  }

  const declaredSlugs = (source.related ?? []).filter((rel) => neighborSlugs.has(rel));
  const orderedSlugs = new Set([...declaredSlugs, ...neighborSlugs]);
  const sameDomain: VocabDoc[] = [];
  const crossDomain: VocabDoc[] = [];
  for (const relSlug of orderedSlugs) {
    const target = bySlug.get(relSlug);
    if (!target) continue;
    if (target.domainSlug === source.domainSlug) sameDomain.push(target);
    else crossDomain.push(target);
  }
  return { sameDomain, crossDomain };
}

/** True for a list that an address with filters asks for. */
export const matchesListFilter = (doc: VocabDoc, filter: ListFilter): boolean =>
  (!filter.domain || doc.domainSlug === filter.domain) &&
  (!filter.family || doc.familySlug === filter.family) &&
  (!filter.scope || doc.scope.includes(filter.scope)) &&
  (!filter.universal || doc.scope.includes("Universal"));

export function parseSlugListInput(
  raw: string,
  docs: readonly VocabDoc[],
): {
  readonly matched: readonly VocabDoc[];
  readonly unknown: readonly string[];
} {
  const bySlug = new Map(docs.map((d) => [d.slug.toLowerCase(), d]));
  const tokens = raw
    .split(/[\s,;]+/)
    .map((part) =>
      part
        .trim()
        .replace(/^[-*•`"'([]+|[*`,;:"')\].]+$/g, "")
        .replace(/^.*\/([^/]+)$/, "$1")
        .replace(/\.md$/i, "")
        .toLowerCase(),
    )
    .filter(Boolean);

  const seen = new Set<string>();
  const matched: VocabDoc[] = [];
  const unknown: string[] = [];

  for (const rawToken of tokens) {
    const token = LEGACY_VOCAB_SLUG_ALIASES[rawToken] ?? rawToken;
    if (seen.has(token)) continue;
    seen.add(token);
    const hit = bySlug.get(token);
    if (hit) matched.push(hit);
    else unknown.push(rawToken);
  }
  return { matched, unknown };
}
