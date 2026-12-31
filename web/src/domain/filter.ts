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

export function searchWords(text: string): string[] {
  return foldSearchText(text)
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean);
}

export function searchKey(words: readonly string[]): string {
  return words.map((word) => ` ${word}`).join("");
}

export const NAME_MATCH = { exact: 0, begins: 1, words: 2, contains: 3, none: 4 } as const;

export function rankName(nameKey: string, words: readonly string[]): number {
  if (words.length === 0) return NAME_MATCH.none;
  const typed = searchKey(words);
  if (nameKey === typed) return NAME_MATCH.exact;
  if (nameKey.startsWith(typed)) return NAME_MATCH.begins;
  if (words.every((word) => nameKey.includes(` ${word}`))) return NAME_MATCH.words;
  if (words.every((word) => nameKey.includes(word))) return NAME_MATCH.contains;
  return NAME_MATCH.none;
}
