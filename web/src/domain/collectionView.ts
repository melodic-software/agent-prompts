import type { CollectionDescription } from "./collectionDescription.ts";
import { searchWords } from "./filter.ts";

export type ChosenFilters = Readonly<Record<string, readonly string[]>>;

export interface CollectionView {
  readonly query: string;
  readonly filters: ChosenFilters;
  readonly order: string | null;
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
  searchWords(query).length > 0;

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

export const showAll = (view: CollectionView): CollectionView => ({
  ...searchFor(view, ""),
  filters: {},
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

export const automaticOrder = (description: Description, view: CollectionView): string =>
  isSearching(view) ? BEST_MATCH : description.orders[0].id;

export const currentOrder = (description: Description, view: CollectionView): string =>
  view.order ?? automaticOrder(description, view);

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

export function readView(description: Description, written: string): CollectionView {
  const params = new URLSearchParams(written);
  const oneOf = (known: readonly string[], raw: string | null) =>
    known.find((id) => id === raw) ?? null;
  const filters = description.filters
    .map(({ id }) => [id, readValues(params.get(id))] as const)
    .filter(([, values]) => values.length > 0);
  const query = params.get("find")?.trim() ?? "";
  const orders = description.orders.map(({ id }) => id);
  return {
    query,
    filters: Object.fromEntries(filters),
    order: oneOf(isSearching({ query }) ? [BEST_MATCH, ...orders] : orders, params.get("sort")),
    group: oneOf([NO_GROUP, ...description.groups.map(({ id }) => id)], params.get("group")),
    page: readPage(params.get("page")),
  };
}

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
