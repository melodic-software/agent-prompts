import type { CollectionDescription } from "./collectionDescription.ts";

/** The chosen values by the id of their filter. Values of one filter widen, filters narrow. */
export type ChosenFilters = Readonly<Record<string, readonly string[]>>;

/** What a person has set on one collection. */
export interface CollectionView {
  readonly query: string;
  readonly filters: ChosenFilters;
  /** null: the best match while something is typed, otherwise the order the collection starts with. */
  readonly order: string | null;
  /** null: the groups the collection starts with, as long as its first order holds. */
  readonly group: string | null;
  readonly page: number;
}

export const BEST_MATCH = "match";
export const NO_GROUP = "none";

export const DEFAULT_VIEW: CollectionView = {
  query: "",
  filters: {},
  order: null,
  group: null,
  page: 1,
};

type Description = Pick<CollectionDescription<never>, "orders" | "filters" | "groups"> & {
  readonly isGrouped?: boolean;
};

export const isSearching = ({ query }: Pick<CollectionView, "query">): boolean =>
  query.trim() !== "";

/** Typing begins with the best match first, and an emptied field brings the first order back. */
export function searchFor(view: CollectionView, query: string): CollectionView {
  const isSameActivity = isSearching(view) === isSearching({ query });
  return { ...view, query, page: 1, order: isSameActivity ? view.order : null };
}

export function chooseValues(
  view: CollectionView,
  filter: string,
  values: readonly string[],
): CollectionView {
  const { [filter]: _previous, ...others } = view.filters;
  return {
    ...view,
    page: 1,
    filters: values.length > 0 ? { ...others, [filter]: values } : others,
  };
}

/** Shows the whole collection again; order and groups hide nothing and stay. */
export const showAll = (view: CollectionView): CollectionView => ({
  ...(isSearching(view) ? searchFor(view, "") : view),
  filters: {},
  page: 1,
});

export const orderBy = (view: CollectionView, order: string): CollectionView => ({
  ...view,
  order,
  page: 1,
});

export const groupBy = (view: CollectionView, group: string): CollectionView => ({
  ...view,
  group,
  page: 1,
});

export const showPage = (view: CollectionView, page: number): CollectionView => ({ ...view, page });

/** The order that holds when none was chosen. */
export const automaticOrder = (description: Description, view: CollectionView): string =>
  isSearching(view) ? BEST_MATCH : description.orders[0].id;

export const currentOrder = (description: Description, view: CollectionView): string =>
  view.order ?? automaticOrder(description, view);

/** Groups belong to the first order: any other one is a ranking that groups would cut into pieces. */
export function automaticGroup(description: Description, view: CollectionView): string {
  const isFirstOrder = currentOrder(description, view) === description.orders[0].id;
  return (description.isGrouped && isFirstOrder && description.groups[0]?.id) || NO_GROUP;
}

export const currentGroup = (description: Description, view: CollectionView): string =>
  view.group ?? automaticGroup(description, view);

const readPage = (raw: string | null): number =>
  raw && /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : 1;

const readValues = (raw: string | null): readonly string[] => [
  ...new Set(
    (raw ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  ),
];

/** The view that was written down. Orders and groups that do not exist any more count as not named. */
export function readView(description: Description, written: string): CollectionView {
  const params = new URLSearchParams(written);
  const oneOf = (known: readonly string[], raw: string | null) =>
    known.find((id) => id === raw) ?? null;
  const filters = description.filters
    .map(({ id }) => [id, readValues(params.get(id))] as const)
    .filter(([, values]) => values.length > 0);
  return {
    query: params.get("find")?.trim() ?? "",
    filters: Object.fromEntries(filters),
    order: oneOf([BEST_MATCH, ...description.orders.map(({ id }) => id)], params.get("sort")),
    group: oneOf([NO_GROUP, ...description.groups.map(({ id }) => id)], params.get("group")),
    page: readPage(params.get("page")),
  };
}

/** What differs from the view at the start, in the form of a query of an address. */
export function formatView(description: Description, view: CollectionView): string {
  const { query, filters, order, group, page } = view;
  const parts: readonly (readonly [string, string | null])[] = [
    ["find", query.trim()],
    ...description.filters.map(({ id }) => [id, (filters[id] ?? []).join(",")] as const),
    ["sort", order === automaticOrder(description, view) ? null : order],
    ["group", group === automaticGroup(description, view) ? null : group],
    ["page", page > 1 ? String(page) : null],
  ];
  return parts
    .flatMap(([key, value]) => (value ? `${key}=${encodeURIComponent(value)}` : []))
    .join("&");
}
