import { matchesSearchTerms, parseSearchTerms } from "./filter.ts";
import type { VocabDoc, VocabDomain, VocabPreset, VocabSortMode } from "./types.ts";

export const CANONICAL_VOCAB_SCOPES: readonly string[] = [
  "Universal",
  "Web",
  "Backend",
  "Distributed",
  "Realtime",
  "AI",
  "2D",
  "3D",
  "XR",
  "Media",
];

const FAMILY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "product-experience":
    "Product viability, human interaction, interface copy, and visual direction",
  "software-craft":
    "Software architecture, engineering, quality verification, and artificial intelligence",
  "platform-infrastructure": "Data systems, computing systems, production operations, and security",
  "creative-media":
    "Computer graphics, video production, audio craft, game craft, and game mechanics",
};

export interface VocabFamilyGroup {
  readonly family: string;
  readonly familySlug: string;
  readonly description: string;
  readonly domains: readonly VocabDomain[];
  readonly totalSlices: number;
}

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

export function getVocabDomainKey(doc: VocabDoc): string {
  if (doc.domainSlug) return doc.domainSlug;
  return doc.isLocal ? "local" : "custom";
}

export function getVocabFamilyKey(doc: VocabDoc): string {
  if (doc.isLocal || doc.domainSlug === "local" || doc.domainSlug === "custom") return "local";
  return doc.familySlug;
}

export function groupDomainsByFamily(domains: readonly VocabDomain[]): readonly VocabFamilyGroup[] {
  const map = new Map<
    string,
    { family: string; familySlug: string; domains: VocabDomain[]; totalSlices: number }
  >();
  for (const domain of domains) {
    const familySlug = domain.familySlug || "software-craft";
    const family = domain.family || "Software Craft";
    const existing = map.get(familySlug);
    if (existing) {
      existing.domains.push(domain);
      existing.totalSlices += domain.vocabCount;
    } else {
      map.set(familySlug, {
        family,
        familySlug,
        domains: [domain],
        totalSlices: domain.vocabCount,
      });
    }
  }
  return Array.from(map.values()).map((entry) => ({
    ...entry,
    description: FAMILY_DESCRIPTIONS[entry.familySlug] ?? "",
  }));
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
): { readonly sameDomain: readonly VocabDoc[]; readonly crossDomain: readonly VocabDoc[] } {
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

export function getSelectionSuggestions(
  selectedIds: ReadonlySet<string> | readonly string[],
  docs: readonly VocabDoc[],
  graph: ReadonlyMap<string, ReadonlySet<string>>,
  limit = 6,
  vocabBySlug?: ReadonlyMap<string, VocabDoc>,
): readonly VocabDoc[] {
  const selectedSet = selectedIds instanceof Set ? selectedIds : new Set(selectedIds);
  if (selectedSet.size === 0 || limit <= 0) return [];
  const bySlug = vocabBySlug ?? new Map(docs.map((d) => [d.slug, d]));
  const scores = new Map<string, number>();

  for (const slug of selectedSet) {
    const neighbors = graph.get(slug);
    if (!neighbors) continue;
    for (const rel of neighbors) {
      if (selectedSet.has(rel) || !bySlug.has(rel)) continue;
      scores.set(rel, (scores.get(rel) ?? 0) + 1);
    }
  }

  return Array.from(scores.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      const docA = bySlug.get(a[0]);
      const docB = bySlug.get(b[0]);
      if (docA && docB && docA.tierOrder !== docB.tierOrder) {
        return docA.tierOrder - docB.tierOrder;
      }
      return a[0].localeCompare(b[0]);
    })
    .slice(0, limit)
    .map(([slug]) => bySlug.get(slug))
    .filter((doc): doc is VocabDoc => Boolean(doc));
}

export function getAdjacentDomains(options: {
  readonly domainSlug: string;
  readonly domains: readonly VocabDomain[];
  readonly docs: readonly VocabDoc[];
  readonly graph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly limit?: number;
  readonly vocabBySlug?: ReadonlyMap<string, VocabDoc>;
}): readonly VocabDomain[] {
  const { domainSlug, domains, docs, graph, limit = 3 } = options;
  const bySlug = options.vocabBySlug ?? new Map(docs.map((d) => [d.slug, d]));
  const domBySlug = new Map(domains.map((d) => [d.slug, d]));
  const counts = new Map<string, number>();

  for (const doc of docs) {
    if (doc.domainSlug !== domainSlug) continue;
    for (const rel of graph.get(doc.slug) ?? []) {
      const target = bySlug.get(rel);
      if (!target || target.domainSlug === domainSlug || !domBySlug.has(target.domainSlug)) {
        continue;
      }
      counts.set(target.domainSlug, (counts.get(target.domainSlug) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([slug]) => domBySlug.get(slug))
    .filter((d): d is VocabDomain => Boolean(d));
}

function matchesRichVocabTerms(doc: VocabDoc, terms: readonly string[]): boolean {
  const fields = [
    doc.title,
    doc.slug,
    doc.domain,
    doc.domainSlug,
    doc.cluster,
    doc.subGroup,
    doc.summary,
    ...(doc.scope ?? []),
    ...(doc.related ?? []),
    ...(doc.previewTerms ?? []),
    ...doc.headings,
    doc.content,
  ];
  return matchesSearchTerms(fields, terms);
}

interface VocabSortContext {
  readonly sort: VocabSortMode;
  readonly selectedIds: ReadonlySet<string>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly docOrder: ReadonlyMap<string, number>;
}

interface VocabFilterCriteria {
  readonly domainSlug: string;
  readonly familyFilter: string;
  readonly universalOnly: boolean;
  readonly domainFamilyBySlug?: ReadonlyMap<string, string> | undefined;
  readonly subGroup: string;
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly selectedIds: ReadonlySet<string>;
  readonly terms: readonly string[];
}

function compareByTierOrder(a: VocabDoc, b: VocabDoc, ctx: VocabSortContext): number {
  const da = ctx.domainOrder.get(a.domainSlug) ?? Number.MAX_SAFE_INTEGER;
  const db = ctx.domainOrder.get(b.domainSlug) ?? Number.MAX_SAFE_INTEGER;
  if (da !== db) return da - db;
  if (a.tierOrder !== b.tierOrder) return a.tierOrder - b.tierOrder;
  const oa = ctx.docOrder.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
  const ob = ctx.docOrder.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
  return oa === ob ? a.title.localeCompare(b.title) : oa - ob;
}

function compareSelectedFirst(a: VocabDoc, b: VocabDoc, selectedIds: ReadonlySet<string>): number {
  const sa = selectedIds.has(a.slug) ? 0 : 1;
  const sb = selectedIds.has(b.slug) ? 0 : 1;
  return sa - sb;
}

function compareVocabDocs(a: VocabDoc, b: VocabDoc, ctx: VocabSortContext): number {
  if (ctx.sort === "title") return a.title.localeCompare(b.title);
  if (ctx.sort === "terms") {
    return b.termCount - a.termCount || a.title.localeCompare(b.title);
  }
  if (ctx.sort === "selected") {
    const selDiff = compareSelectedFirst(a, b, ctx.selectedIds);
    if (selDiff !== 0) return selDiff;
  }
  return compareByTierOrder(a, b, ctx);
}

function matchesDomainFilter(doc: VocabDoc, domainSlug: string): boolean {
  if (!domainSlug || domainSlug === "all") return true;
  if (domainSlug === "local") return Boolean(doc.isLocal);
  return doc.domainSlug === domainSlug;
}

function matchesFamilyFilter(
  doc: VocabDoc,
  familyFilter: string,
  domainFamilyBySlug?: ReadonlyMap<string, string>,
): boolean {
  if (!familyFilter || familyFilter === "all") return true;
  if (familyFilter === "local") return Boolean(doc.isLocal);
  const resolvedFamily = domainFamilyBySlug?.get(doc.domainSlug) ?? getVocabFamilyKey(doc);
  return resolvedFamily === familyFilter;
}

function matchesVocabFilters(doc: VocabDoc, criteria: VocabFilterCriteria): boolean {
  if (criteria.onlySelected && !criteria.selectedIds.has(doc.slug)) return false;
  if (!matchesDomainFilter(doc, criteria.domainSlug)) return false;
  if (!matchesFamilyFilter(doc, criteria.familyFilter, criteria.domainFamilyBySlug)) return false;
  if (criteria.universalOnly && !(doc.scope ?? []).includes("Universal")) return false;
  if (criteria.subGroup && criteria.subGroup !== "all" && doc.subGroup !== criteria.subGroup) {
    return false;
  }
  if (criteria.scope && criteria.scope !== "all" && !(doc.scope ?? []).includes(criteria.scope)) {
    return false;
  }
  return matchesRichVocabTerms(doc, criteria.terms);
}

export function filterAndSortVocabDocs(options: {
  readonly docs: readonly VocabDoc[];
  readonly query: string;
  readonly domainSlug: string;
  readonly subGroup: string;
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly selectedIds: ReadonlySet<string>;
  readonly sort: VocabSortMode;
  readonly domainOrder?: ReadonlyMap<string, number>;
  readonly familyFilter?: string | undefined;
  readonly universalOnly?: boolean | undefined;
  readonly domainFamilyBySlug?: ReadonlyMap<string, string> | undefined;
}): VocabDoc[] {
  const { docs, query, domainSlug, subGroup, scope, onlySelected, selectedIds, sort } = options;
  const terms = parseSearchTerms(query);
  const domainOrder = options.domainOrder ?? new Map<string, number>();
  const docOrder = new Map(docs.map((d, idx) => [d.slug, idx]));
  const criteria: VocabFilterCriteria = {
    domainSlug,
    familyFilter: options.familyFilter ?? "all",
    universalOnly: Boolean(options.universalOnly),
    domainFamilyBySlug: options.domainFamilyBySlug,
    subGroup,
    scope,
    onlySelected,
    selectedIds,
    terms,
  };

  const sortContext: VocabSortContext = { sort, selectedIds, domainOrder, docOrder };
  return docs
    .filter((doc) => matchesVocabFilters(doc, criteria))
    .sort((a, b) => compareVocabDocs(a, b, sortContext));
}

export function buildVocabRecommendPrompt(domainSlug: string | null, baseRawUrl: string): string {
  const cleanBase = baseRawUrl.replace(/\/+$/, "");
  const taskRef = cleanBase
    ? `${cleanBase}/tasks/select-domain-vocabulary/prompt.md`
    : "tasks/select-domain-vocabulary/prompt.md";
  const scope = domainSlug || "auto";
  return [
    `Run tasks/select-domain-vocabulary/prompt.md (${taskRef}) against this project.`,
    `DOMAINS: ${scope}`,
    "MODE: single-session (or multi-agent-packages)",
    "MAX_SLICES_PER_PACKAGE: 6",
    "",
    "Use 3-hop progressive disclosure (prompts/vocabulary/README.md -> <domain>/README.md -> <slug>.md), follow Related slugs across domain boundaries when needed, and return a comma-separated slug list ready for Import slugs.",
  ].join("\n");
}

export function parseSlugListInput(
  raw: string,
  docs: readonly VocabDoc[],
): { readonly matched: readonly VocabDoc[]; readonly unknown: readonly string[] } {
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
