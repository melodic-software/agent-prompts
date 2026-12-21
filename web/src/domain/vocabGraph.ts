import type { VocabDoc, VocabDomain, VocabSortMode } from "./types.ts";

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

function collectOrderedRelatedSlugs(
  declaredRelated: readonly string[],
  neighborSlugs: ReadonlySet<string>,
): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  const addIfNew = (rel: string) => {
    if (!seen.has(rel)) {
      seen.add(rel);
      ordered.push(rel);
    }
  };
  for (const rel of declaredRelated) {
    if (neighborSlugs.has(rel)) addIfNew(rel);
  }
  for (const rel of neighborSlugs) {
    addIfNew(rel);
  }
  return ordered;
}

export function getRelatedVocabs(
  slug: string,
  docs: readonly VocabDoc[],
  graph: ReadonlyMap<string, ReadonlySet<string>>,
): { readonly sameDomain: readonly VocabDoc[]; readonly crossDomain: readonly VocabDoc[] } {
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  const source = bySlug.get(slug);
  const neighborSlugs = graph.get(slug);
  if (!source || !neighborSlugs || neighborSlugs.size === 0) {
    return { sameDomain: [], crossDomain: [] };
  }

  const orderedSlugs = collectOrderedRelatedSlugs(source.related ?? [], neighborSlugs);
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
): readonly VocabDoc[] {
  const selectedSet = selectedIds instanceof Set ? selectedIds : new Set(selectedIds);
  if (selectedSet.size === 0 || limit <= 0) return [];
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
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
}): readonly VocabDomain[] {
  const { domainSlug, domains, docs, graph, limit = 3 } = options;
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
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
  if (terms.length === 0) return true;
  const haystack = [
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
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((word) => haystack.includes(word));
}

interface VocabSortContext {
  readonly sort: VocabSortMode;
  readonly selectedIds: ReadonlySet<string>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly docOrder: ReadonlyMap<string, number>;
}

interface VocabFilterCriteria {
  readonly domainSlug: string;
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
  return oa !== ob ? oa - ob : a.title.localeCompare(b.title);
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

function matchesVocabFilters(doc: VocabDoc, criteria: VocabFilterCriteria): boolean {
  if (criteria.onlySelected && !criteria.selectedIds.has(doc.slug)) return false;
  if (!matchesDomainFilter(doc, criteria.domainSlug)) return false;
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
}): VocabDoc[] {
  const { docs, query, domainSlug, subGroup, scope, onlySelected, selectedIds, sort } = options;
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const domainOrder = options.domainOrder ?? new Map<string, number>();
  const docOrder = new Map(docs.map((d, idx) => [d.slug, idx]));
  const criteria: VocabFilterCriteria = {
    domainSlug,
    subGroup,
    scope,
    onlySelected,
    selectedIds,
    terms,
  };

  const filtered = docs.filter((doc) => matchesVocabFilters(doc, criteria));
  return [...filtered].sort((a, b) =>
    compareVocabDocs(a, b, { sort, selectedIds, domainOrder, docOrder }),
  );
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

  for (const token of tokens) {
    if (seen.has(token)) continue;
    seen.add(token);
    const hit = bySlug.get(token);
    if (hit) matched.push(hit);
    else unknown.push(token);
  }
  return { matched, unknown };
}
