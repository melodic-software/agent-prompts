import { NAME_MATCH, rankName, searchKey, searchWords } from "./filter.ts";

export interface Findable {
  readonly nameKey: string;
  readonly textKey: string;
}

const keyOf = (text: string): string => searchKey(searchWords(text));

export const toFindable = (name: string, texts: readonly string[]): Findable => ({
  nameKey: keyOf(name),
  textKey: [name, ...texts].map(keyOf).join("\n"),
});

export function createRanking(query: string): (entry: Findable) => number | null {
  const words = searchWords(query);
  const starts = words.map((word) => searchKey([word]));
  return ({ nameKey, textKey }) => {
    if (words.length === 0) return 0;
    const byName = rankName(nameKey, words);
    if (byName !== NAME_MATCH.none) return byName;
    return starts.every((word) => textKey.includes(word)) ? NAME_MATCH.none : null;
  };
}
