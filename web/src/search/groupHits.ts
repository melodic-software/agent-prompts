import { findNearest, type SearchHit, search } from "../domain/search.ts";
import { SEARCH_KINDS, type SearchIndex, type SearchKind } from "../domain/searchIndex.ts";

const ALONE = 20;
const TOGETHER = 5;

interface KindOfHits {
  readonly kind: SearchKind;
  readonly hits: readonly SearchHit[];
  readonly total: number;
}

export interface GroupedHits {
  readonly groups: readonly KindOfHits[];
  readonly total: number;
}

export const keyOfHit = ({ item: { kind, id, section } }: SearchHit): string =>
  [kind, id, section?.id].join(" ");

function groupNearest(index: SearchIndex, query: string): readonly KindOfHits[] {
  const nearest = findNearest(index, query, SEARCH_KINDS);
  return [...new Set(nearest.map(({ item }) => item.kind))].map((kind) => {
    const hits = nearest.filter(({ item }) => item.kind === kind);
    return { kind, hits, total: hits.length };
  });
}

export function groupHits(
  index: SearchIndex,
  query: string,
  open: readonly SearchKind[] = [],
): GroupedHits {
  const best = search(index, query, { limit: ALONE });
  if (best.total === 0) return { groups: groupNearest(index, query), total: 0 };
  const kinds = new Set([...best.hits.map(({ item }) => item.kind), ...SEARCH_KINDS]);
  const found = [...kinds]
    .map((kind) => {
      const limit = open.includes(kind) ? Number.POSITIVE_INFINITY : ALONE;
      return { kind, ...search(index, query, { kinds: [kind], limit }) };
    })
    .filter(({ total }) => total > 0);
  const shown = found.length > 1 ? TOGETHER : ALONE;
  const groups = found.map(({ kind, hits, total }) => ({
    kind,
    total,
    hits: open.includes(kind) ? hits : hits.slice(0, shown),
  }));
  return { groups, total: best.total };
}
