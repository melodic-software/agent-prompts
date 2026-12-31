import type { CollectionDescription } from "./collectionDescription.ts";
import type { CollectionFilter, CollectionResult } from "./collectionResult.ts";

type Noun = CollectionDescription<never>["noun"];

const NUMBERS = new Intl.NumberFormat("en");

export const describeNumber = (count: number, { one, many }: Noun): string =>
  `${NUMBERS.format(count)} ${count === 1 ? one : many}`;

/** The line that says how much is there and how much of it is shown. */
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

/** "Domain: Audio"; only the name where the filter has no other value. */
export const describeChosen = ({ label, chosen }: CollectionFilter): string => {
  const names = chosen.map(({ name }) => name).join(", ");
  return label === names ? names : `${label}: ${names}`;
};

/** Says why nothing is shown. */
export function describeMiss(query: string, { many }: Noun): string {
  const typed = query.trim();
  return typed ? `No ${many} fit “${typed}”.` : `No ${many} fit these filters.`;
}
