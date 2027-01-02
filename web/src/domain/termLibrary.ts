import { searchWords } from "./filter.ts";

interface Example {
  readonly work: string;
  readonly kind: string;
  readonly year: number | null;
  readonly how: string;
}

interface Source {
  readonly title: string;
  readonly url: string;
  readonly kind: "official" | "academic" | "reference" | "trade" | "community";
  readonly checked: string;
}

export interface TermRecord {
  readonly term: string;
  readonly aka: readonly string[];
  readonly section: string | null;
  readonly meaning: string;
  readonly definition: string;
  readonly phrases: readonly string[];
  readonly examples: readonly Example[];
  readonly sources: readonly [Source, ...Source[]];
  readonly credit?: string;
}

export type Term = Pick<TermRecord, "term" | "aka" | "section" | "meaning"> & {
  readonly list: string;
};

export type TermDetails = Pick<TermRecord, "definition" | "sources" | "credit">;

export interface TermLibrary {
  readonly terms: readonly Term[];
  readonly postings: Readonly<Record<string, readonly number[]>>;
}

const WEIGHTS = {
  term: 6,
  aka: 5,
  meaning: 3,
  phrases: 3,
  definition: 2,
  examples: 2,
  list: 1,
} as const;
type Field = keyof typeof WEIGHTS;
const FIELDS = Object.keys(WEIGHTS) as readonly Field[];

const LENGTH_EFFECT = 0.6;
const SATURATION = 3;
const STORED_DIGITS = 10;
const TRUST_IN_BEGINNING = 0.5;
const SAME_BEGINNINGS = 12;
const NAMED = 1000;

const SKIPPED = new Set(
  "a an the of to in on at by for and or is are was it its that this these those with from as be you your i me my they them their when where what which who how so then than too very can could would like thing one some any do does did not no there here have has had if but about into out up called know knows something someone want".split(
    " ",
  ),
);

const ENDINGS: readonly (readonly [end: string, minLength: number, next: string])[] = [
  ["ing", 6, ""],
  ["ied", 5, "y"],
  ["ies", 5, "y"],
  ["ed", 5, ""],
  ["ly", 5, ""],
  ["s", 4, ""],
];

function stemOf(word: string): string {
  const ending = ENDINGS.find(
    ([end, minLength]) => word.length >= minLength && word.endsWith(end) && !word.endsWith("ss"),
  );
  const short = ending ? word.slice(0, -ending[0].length) + ending[2] : word;
  const single = short.length > 4 && short.at(-1) === short.at(-2) ? short.slice(0, -1) : short;
  return single.length > 4 && single.endsWith("e") ? single.slice(0, -1) : single;
}

function termWords(text: string): readonly string[] {
  const all = searchWords(text.replaceAll(/['\p{Pi}\p{Pf}]/gu, ""));
  const telling = all.filter((word) => !SKIPPED.has(word));
  return (telling.length > 0 ? telling : all).map(stemOf);
}

const nameKey = (words: readonly string[]): string => `=${words.join(" ")}`;
const NO_NAME = nameKey([]);

export function buildTermLibrary(
  lists: readonly {
    readonly slug: string;
    readonly title: string;
    readonly records: readonly TermRecord[];
  }[],
): TermLibrary {
  const rows = lists.flatMap(({ slug, title, records }) =>
    records.map((record) => {
      const words: Readonly<Record<Field, readonly string[]>> = {
        term: termWords(record.term),
        aka: record.aka.flatMap(termWords),
        meaning: termWords(record.meaning),
        phrases: record.phrases.flatMap(termWords),
        definition: termWords(record.definition),
        examples: record.examples.flatMap(({ work, how }) => termWords(`${work} ${how}`)),
        list: termWords(title),
      };
      return { record, slug, words };
    }),
  );
  const averages = Object.fromEntries(
    FIELDS.map((field) => {
      const lengths = rows.map(({ words }) => words[field].length).filter(Boolean);
      return [field, lengths.reduce((sum, length) => sum + length, 0) / (lengths.length || 1)];
    }),
  ) as Readonly<Record<Field, number>>;

  const postings = new Map<string, number[]>();
  const lastOf = new Map<string, number>();
  const post = (key: string, at: number, weight: number): void => {
    if (key === NO_NAME) return;
    const list = postings.get(key) ?? [];
    postings.set(key, list);
    list.push(at - (lastOf.get(key) ?? 0), weight);
    lastOf.set(key, at);
  };
  rows.forEach(({ record, words }, at) => {
    const weights = new Map<string, number>();
    for (const field of FIELDS) {
      const length = words[field].length / averages[field];
      const weight = WEIGHTS[field] / (1 - LENGTH_EFFECT + LENGTH_EFFECT * length);
      for (const word of words[field]) weights.set(word, (weights.get(word) ?? 0) + weight);
    }
    for (const [word, weight] of weights) post(word, at, Math.ceil(weight * STORED_DIGITS));
    const names = new Set(record.aka.map((name) => nameKey(termWords(name))));
    const ownName = nameKey(termWords(record.term));
    names.delete(ownName);
    post(ownName, at, 2);
    for (const name of names) post(name, at, 1);
  });
  return {
    terms: rows.map(({ record: { term, aka, section, meaning }, slug }) => ({
      term,
      aka,
      section,
      meaning,
      list: slug,
    })),
    postings: Object.fromEntries(postings),
  };
}

function forEachPosting(
  list: readonly number[],
  visit: (at: number, weight: number) => void,
): void {
  let at = 0;
  for (let i = 0; i < list.length; i += 2) {
    at += list[i] ?? 0;
    visit(at, list[i + 1] ?? 0);
  }
}

function findKeys({ postings }: TermLibrary, word: string): readonly string[] {
  if (postings[word]) return [word];
  if (word.length < 4) return [];
  return Object.keys(postings)
    .filter((key) => key.startsWith(word) || (key.length > 3 && word.startsWith(key)))
    .slice(0, SAME_BEGINNINGS);
}

export function findTerms(library: TermLibrary, query: string, limit: number): readonly Term[] {
  const { terms, postings } = library;
  const typed = termWords(query);
  const words = [...new Set(typed)];
  const scores = new Map<number, number>();
  const counts = new Map<number, number>();
  for (const word of words) {
    const best = new Map<number, number>();
    for (const key of findKeys(library, word)) {
      const list = postings[key] ?? [];
      const count = list.length / 2;
      const rarity = Math.log(1 + (terms.length - count + 0.5) / (count + 0.5));
      const trust = key === word ? 1 : TRUST_IN_BEGINNING;
      forEachPosting(list, (at, stored) => {
        const weight = stored / STORED_DIGITS;
        const score = (trust * rarity * weight) / (SATURATION + weight);
        best.set(at, Math.max(score, best.get(at) ?? 0));
      });
    }
    for (const [at, score] of best) {
      scores.set(at, (scores.get(at) ?? 0) + score);
      counts.set(at, (counts.get(at) ?? 0) + 1);
    }
  }
  for (const [at, count] of counts) {
    scores.set(at, ((scores.get(at) ?? 0) * (1 + count / words.length)) / 2);
  }
  forEachPosting(postings[nameKey(typed)] ?? [], (at, weight) => {
    scores.set(at, (scores.get(at) ?? 0) + weight * NAMED);
  });
  return [...scores]
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .flatMap(([at]) => terms[at] ?? []);
}
