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
  readonly showDeprecated: boolean;
  readonly pinned: ReadonlySet<string>;
}): PromptItem[] {
  const { prompts, search, category, sort, showDeprecated, pinned } = options;
  const terms = parseSearchTerms(search);

  const filtered = prompts.filter((p) => {
    if (!showDeprecated && p.status === "deprecated") return false;
    if (category === "Pinned" && !pinned.has(p.slug)) return false;
    if (category !== "All" && category !== "Pinned" && p.category !== category) return false;
    return matchesSearchTerms(
      [p.title, p.slug, p.summary, p.category, p.sourceLabel, ...p.params.map((x) => x.name)],
      terms,
    );
  });

  return filtered.sort((a, b) => comparePrompts(a, b, sort, pinned));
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
  return docs.filter((d) => matchesSearchTerms([d.title, d.path, d.group], terms));
}
