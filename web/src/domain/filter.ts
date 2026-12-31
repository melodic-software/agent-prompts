import { GENERAL_SLUG } from "./sources.ts";
import type { PromptItem, RuleDoc, SortMode } from "./types.ts";

const LABEL_COLLATOR = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

export function compareLabels(a: string, b: string): number {
  return LABEL_COLLATOR.compare(a, b);
}

export function foldSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{Mn}/gu, "")
    .toLowerCase();
}

export function parseSearchTerms(query: string): string[] {
  return foldSearchText(query).trim().split(/\s+/).filter(Boolean);
}

export function matchesSearchTerms(fields: readonly string[], terms: readonly string[]): boolean {
  if (terms.length === 0) return true;
  const haystack = foldSearchText(fields.join(" "));
  return terms.every((word) => haystack.includes(foldSearchText(word)));
}

/** The words of a text as every search compares them: without case, accents or punctuation. */
export function searchWords(text: string): string[] {
  return foldSearchText(text)
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean);
}

/** Words with a space before each, so that " aud" is found only where a word begins. */
export function searchKey(words: readonly string[]): string {
  return words.map((word) => ` ${word}`).join("");
}

export const NAME_MATCH = { exact: 0, begins: 1, words: 2, contains: 3, none: 4 } as const;

/** How well a name fits what was typed; smaller is better. The one ranking of all searches. */
export function rankName(nameKey: string, words: readonly string[]): number {
  if (words.length === 0) return NAME_MATCH.none;
  const typed = searchKey(words);
  if (nameKey === typed) return NAME_MATCH.exact;
  if (nameKey.startsWith(typed)) return NAME_MATCH.begins;
  if (words.every((word) => nameKey.includes(` ${word}`))) return NAME_MATCH.words;
  if (words.every((word) => nameKey.includes(word))) return NAME_MATCH.contains;
  return NAME_MATCH.none;
}

/** Puts the names that fit best first and keeps the given order among equals. */
export function sortByName<T>(
  items: readonly T[],
  query: string,
  nameOf: (item: T) => string,
): T[] {
  const words = searchWords(query);
  return items
    .map((item) => ({ item, rank: rankName(searchKey(searchWords(nameOf(item))), words) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

function comparePrompts(
  a: PromptItem,
  b: PromptItem,
  sort: SortMode,
  pinned: ReadonlySet<string>,
): number {
  if (a.slug === GENERAL_SLUG) return -1;
  if (b.slug === GENERAL_SLUG) return 1;
  if (sort === "pinned") {
    const pa = pinned.has(a.slug) ? 0 : 1;
    const pb = pinned.has(b.slug) ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return compareLabels(a.title, b.title);
  }
  if (sort === "updated") {
    return b.updatedAt.localeCompare(a.updatedAt) || compareLabels(a.title, b.title);
  }
  return compareLabels(a.title, b.title);
}

export function filterAndSortPrompts(options: {
  readonly prompts: readonly PromptItem[];
  readonly search: string;
  readonly category: string;
  readonly sort: SortMode;
  readonly pinned: ReadonlySet<string>;
}): PromptItem[] {
  const { prompts, search, category, sort, pinned } = options;
  const terms = parseSearchTerms(search);

  const filtered = prompts.filter((p) => {
    if (category === "Pinned" && !pinned.has(p.slug)) return false;
    if (category !== "All" && category !== "Pinned" && p.category !== category) return false;
    return matchesSearchTerms(
      [p.title, p.slug, p.summary, p.category, p.sourceLabel, ...p.params.map((x) => x.name)],
      terms,
    );
  });

  filtered.sort((a, b) => comparePrompts(a, b, sort, pinned));
  return sortByName(filtered, search, (p) => p.title);
}

export function getCategories(
  prompts: readonly PromptItem[],
  pinned: ReadonlySet<string>,
): string[] {
  const present = Array.from(new Set(prompts.map((p) => p.category))).sort(compareLabels);
  const base = ["All"];
  if (pinned.size > 0) base.push("Pinned");
  return [...base, ...present];
}

export function paginateItems<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): {
  readonly pageItems: readonly T[];
  readonly currentPage: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly showPager: boolean;
} {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = items.slice(startIndex, startIndex + pageSize);
  const endIndex = Math.min(items.length, startIndex + pageSize);
  return {
    pageItems,
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    showPager: items.length > pageSize,
  };
}

export function buildPaginationWindow(
  currentPage: number,
  totalPages: number,
): readonly (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  if (safePage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  }
  if (safePage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, "ellipsis", safePage - 1, safePage, safePage + 1, "ellipsis", totalPages];
}

export function filterRulesDocs(docs: readonly RuleDoc[], search: string): RuleDoc[] {
  const terms = parseSearchTerms(search);
  const hits = docs.filter((d) => matchesSearchTerms([d.title, d.path, d.group], terms));
  return sortByName(hits, search, (d) => d.title);
}
