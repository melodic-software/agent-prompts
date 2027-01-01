import type { CollectionDescription } from "./collectionDescription.ts";
import type { CollectionFilter, CollectionResult } from "./collectionResult.ts";
import { isSearching } from "./collectionView.ts";

type Noun = CollectionDescription<never>["noun"];

const NUMBERS = new Intl.NumberFormat("en");

export const describeNumber = (count: number, { one, many }: Noun): string =>
  `${NUMBERS.format(count)} ${count === 1 ? one : many}`;

export function describeResult(
  result: Pick<
    CollectionResult<unknown>,
    "count" | "total" | "isNarrowed" | "first" | "last" | "pageCount"
  >,
  noun: Noun,
): string {
  const { count, total, isNarrowed, first, last, pageCount } = result;
  const all = describeNumber(total, noun);
  const found = isNarrowed ? `${NUMBERS.format(count)} of ${all}` : all;
  if (pageCount === 1) return found;
  return `${found}, ${NUMBERS.format(first)} to ${NUMBERS.format(last)} shown`;
}

export const nameChosen = ({ chosen }: Pick<CollectionFilter, "chosen">): string =>
  chosen.map(({ name }) => name).join(", ");

export const describeChosen = ({ label, chosen }: CollectionFilter): string => {
  const names = nameChosen({ chosen });
  return label === names ? names : `${label}: ${names}`;
};

export function describeMiss(query: string, { many }: Noun): string {
  return isSearching({ query })
    ? `No ${many} fit “${query.trim()}”.`
    : `No ${many} fit these filters.`;
}
