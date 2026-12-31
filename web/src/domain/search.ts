import { NAME_MATCH, rankName, searchKey, searchWords } from "./filter.ts";
import {
  type IndexedItem,
  SEARCH_KINDS,
  type SearchBlock,
  type SearchIndex,
  type SearchItem,
  type SearchKind,
  type SearchSection,
} from "./searchIndex.ts";

const DEFAULT_LIMIT = 20;
const PASSAGES_PER_HIT = 2;
const EXCERPT_BEFORE = 48;
const EXCERPT_AFTER = 120;

const TEXT_MATCH = {
  phrase: NAME_MATCH.none,
  words: NAME_MATCH.none + 1,
} as const;
const NO_MATCH = NAME_MATCH.none + 2;

interface SearchPassage {
  readonly section: SearchSection | null;
  readonly text: string;
  readonly before: string;
  readonly match: string;
  readonly after: string;
}

export interface SearchHit {
  readonly item: SearchItem;
  /**
   * Why the item was found; empty when the name itself matches. One passage for each section, the
   * one with most of the words first. Open the item at `section`: a heading id, the id of a
   * vocabulary section, or the order of a stage. `text` is the whole paragraph as the page shows it.
   */
  readonly passages: readonly SearchPassage[];
  /** The number of sections that match, including those without a passage here. */
  readonly passageCount: number;
}

export interface SearchResult {
  readonly hits: readonly SearchHit[];
  /** The number of hits without the limit. */
  readonly total: number;
}

export interface KindCount {
  readonly kind: SearchKind;
  readonly count: number;
}

interface TypedQuery {
  readonly text: string;
  readonly words: readonly string[];
  readonly key: string;
}

function parseQuery(query: string): TypedQuery {
  const words = searchWords(query);
  return { text: query.trim(), words, key: searchKey(words) };
}

const wordStart = (word: string): string => searchKey([word]);

function rankItem(item: IndexedItem, { words, key }: TypedQuery): number {
  if (words.length === 0) return NO_MATCH;
  const byName = rankName(item.nameKey, words);
  if (item.kind === "section") return byName <= NAME_MATCH.words ? byName : NO_MATCH;
  if (byName <= NAME_MATCH.words) return byName;
  if (item.otherNameKeys.some((name) => rankName(name, words) <= NAME_MATCH.words)) {
    return NAME_MATCH.words;
  }
  if (byName !== NAME_MATCH.none) return byName;
  if (!words.every((word) => item.textKey.includes(wordStart(word)))) return NO_MATCH;
  return item.textKey.includes(key) ? TEXT_MATCH.phrase : TEXT_MATCH.words;
}

interface Token {
  readonly word: string;
  readonly start: number;
  readonly end: number;
}

function tokenize(text: string): readonly Token[] {
  return Array.from(text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)).flatMap(({ 0: raw, index }) =>
    searchWords(raw).map((word) => ({
      word,
      start: index,
      end: index + raw.length,
    })),
  );
}

function findMatch(text: string, words: readonly string[]): readonly [start: number, end: number] {
  const tokens = tokenize(text);
  const typed = searchKey(words);
  const following = (at: number): string =>
    searchKey(tokens.slice(at, at + words.length).map((token) => token.word));
  let at = tokens.findIndex((_, index) => following(index) === typed);
  if (at < 0) at = tokens.findIndex((_, index) => following(index).startsWith(typed));
  const last = tokens[at + words.length - 1];
  const first =
    tokens[at] ?? tokens.find((token) => words.some((word) => token.word.startsWith(word)));
  return first ? [first.start, (at < 0 ? first : (last ?? first)).end] : [0, 0];
}

function clipStart(text: string): string {
  if (text.length <= EXCERPT_BEFORE) return text;
  return `…${text.slice(-EXCERPT_BEFORE).replace(/^\S*\s/, "")}`;
}

function clipEnd(text: string): string {
  if (text.length <= EXCERPT_AFTER) return text;
  return `${text.slice(0, EXCERPT_AFTER).replace(/\s\S*$/, "")}…`;
}

function toPassage({ text, section }: SearchBlock, words: readonly string[]): SearchPassage {
  const [start, end] = findMatch(text, words);
  const line = (part: string) => part.replace(/\s+/g, " ");
  return {
    section,
    text,
    before: clipStart(line(text.slice(0, start))),
    match: line(text.slice(start, end)),
    after: clipEnd(line(text.slice(end))),
  };
}

function findPassages(item: IndexedItem, { words, key }: TypedQuery): readonly SearchBlock[] {
  const blockKeys = item.textKey.split("\n").slice(1);
  const candidates = item.blocks.map((block, at) => {
    const blockKey = blockKeys[at] ?? "";
    const isPhrase = blockKey.includes(key);
    const found = isPhrase ? [key] : words.map(wordStart).filter((word) => blockKey.includes(word));
    return {
      block,
      fit: isPhrase ? words.length + 1 : found.length,
      count: found.reduce((sum, word) => sum + blockKey.split(word).length - 1, 0),
    };
  });
  const bestFit = Math.max(1, ...candidates.map(({ fit }) => fit));
  const bySection = new Map<string, SearchBlock>();
  const best = candidates.filter(({ fit }) => fit === bestFit).sort((a, b) => b.count - a.count);
  for (const { block } of best) {
    const id = block.section?.id ?? "";
    if (!bySection.has(id)) bySection.set(id, block);
  }
  return Array.from(bySection.values());
}

function toHit(item: IndexedItem, query: TypedQuery): SearchHit {
  const byName = rankName(item.nameKey, query.words) !== NAME_MATCH.none;
  const blocks = byName ? [] : findPassages(item, query);
  return {
    item,
    passages: blocks.slice(0, PASSAGES_PER_HIT).map((block) => toPassage(block, query.words)),
    passageCount: blocks.length,
  };
}

const ofKinds = (index: SearchIndex, kinds: readonly SearchKind[] | undefined): SearchIndex =>
  kinds ? index.filter((item) => kinds.includes(item.kind)) : index;

/**
 * Finds items by name first, then by text. Equal matches stand in the order of SEARCH_KINDS and
 * then of the index, so own items win when they come first in it. Nothing typed gives no hits.
 */
export function search(
  index: SearchIndex,
  query: string,
  options: {
    readonly kinds?: readonly SearchKind[];
    readonly limit?: number;
  } = {},
): SearchResult {
  const typed = parseQuery(query);
  const ranked = ofKinds(index, options.kinds)
    .map((item) => ({
      item,
      rank: rankItem(item, typed),
      kind: SEARCH_KINDS.indexOf(item.kind),
      isSection: Number(item.kind === "section"),
      otherSpelling: Number(item.name !== typed.text),
    }))
    .filter(({ rank }) => rank !== NO_MATCH)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.isSection - b.isSection ||
        a.otherSpelling - b.otherSpelling ||
        a.kind - b.kind,
    );
  return {
    hits: ranked.slice(0, options.limit ?? DEFAULT_LIMIT).map(({ item }) => toHit(item, typed)),
    total: ranked.length,
  };
}

/**
 * For a search without a hit among the searched kinds: the other kinds that have hits, with their
 * number. Empty when the search has a hit itself. Sections are not counted, because the list of a
 * matching section always matches too.
 */
export function countHitsElsewhere(
  index: SearchIndex,
  query: string,
  searched: readonly SearchKind[],
): readonly KindCount[] {
  const typed = parseQuery(query);
  const counts = new Map<SearchKind, number>();
  for (const item of index) {
    if (rankItem(item, typed) === NO_MATCH) continue;
    if (searched.includes(item.kind)) return [];
    if (item.kind !== "section") counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
  }
  return SEARCH_KINDS.flatMap((kind) => {
    const count = counts.get(kind);
    return count ? [{ kind, count }] : [];
  });
}

/**
 * For a phrase without a hit: the items that have most of its words. Rare words count more, and
 * words of the name count twice. They are not exact, and the interface must say so. Empty when the
 * search has a hit.
 */
export function findNearest(
  index: SearchIndex,
  query: string,
  kinds: readonly SearchKind[],
  limit = 5,
): readonly SearchHit[] {
  const typed = parseQuery(query);
  const words = Array.from(new Set(typed.words), wordStart);
  const items = ofKinds(index, kinds);
  const found = items.map((item) => words.filter((word) => item.textKey.includes(word)));
  const isHit = (item: IndexedItem, at: number): boolean =>
    found[at]?.length === words.length || rankName(item.nameKey, typed.words) !== NAME_MATCH.none;
  if (items.some(isHit)) return [];
  const itemsPerWord = new Map<string, number>();
  for (const word of found.flat()) itemsPerWord.set(word, (itemsPerWord.get(word) ?? 0) + 1);
  const weigh = (item: IndexedItem, word: string): number =>
    Math.log(1 + items.length / (itemsPerWord.get(word) ?? 1)) *
    (item.nameKey.includes(word) ? 2 : 1);
  return items
    .map((item, at) => ({
      item,
      score: (found[at] ?? []).reduce((sum, word) => sum + weigh(item, word), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => toHit(item, typed));
}
