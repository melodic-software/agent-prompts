import type { CollectionDescription, Field, Order } from "./collectionDescription.ts";
import { createRanking, type Findable, toFindable } from "./collectionSearch.ts";
import {
  automaticGroup,
  automaticOrder,
  BEST_MATCH,
  type CollectionView,
  currentGroup,
  currentOrder,
  isSearching,
  NO_GROUP,
} from "./collectionView.ts";
import { compareLabels } from "./filter.ts";

interface FilterValue {
  readonly id: string;
  readonly name: string;
  readonly count: number;
  readonly isOn: boolean;
}

export interface CollectionFilter {
  readonly id: string;
  readonly label: string;
  readonly values: readonly FilterValue[];
  readonly chosen: readonly FilterValue[];
  /** The entries that are shown without this filter. */
  readonly countWithout: number;
  readonly isOffered: boolean;
}

interface GroupName {
  readonly id: string;
  readonly name: string;
}

export interface CollectionGroup<T> extends GroupName {
  /** The wider group around it, for a field that has one. */
  readonly outer: GroupName | null;
  /** All entries of the group, also those on other pages. */
  readonly count: number;
  readonly entries: readonly T[];
}

interface Offer {
  readonly id: string;
  readonly label: string;
}

export interface CollectionResult<T> {
  readonly groups: readonly CollectionGroup<T>[];
  /** Entries in the collection. */
  readonly total: number;
  /** Entries after search and filters. */
  readonly count: number;
  readonly isNarrowed: boolean;
  readonly filters: readonly CollectionFilter[];
  readonly order: string;
  readonly noteOf: ((entry: T) => string) | undefined;
  readonly group: string;
  readonly page: number;
  readonly pageCount: number;
  /** The numbers of the first and the last entry that are shown. */
  readonly first: number;
  readonly last: number;
  /** Which elements are worth their place for this collection now. */
  readonly offers: {
    readonly search: boolean;
    readonly orders: readonly Offer[];
    readonly groups: readonly Offer[];
  };
}

interface FieldTable {
  readonly values: readonly (readonly string[])[];
  readonly totals: ReadonlyMap<string, number>;
}

interface PreparedCollection<T> {
  readonly description: CollectionDescription<T>;
  readonly entries: readonly T[];
  readonly sequence: (order: string) => readonly number[];
  readonly table: (field: Field<T>) => FieldTable;
  readonly findables: () => readonly Findable[];
}

function sortEntries<T>(
  { nameOf }: CollectionDescription<T>,
  entries: readonly T[],
  { by, isDescending }: Order<T>,
): readonly number[] {
  const names = entries.map(nameOf);
  const keys = entries.map(by);
  const direction = isDescending ? -1 : 1;
  const compareKeys = (a: string | number = 0, b: string | number = 0): number =>
    typeof a === "number" && typeof b === "number" ? a - b : compareLabels(String(a), String(b));
  return Array.from(entries.keys()).sort(
    (a, b) =>
      direction * compareKeys(keys[a], keys[b]) ||
      compareLabels(names[a] ?? "", names[b] ?? "") ||
      a - b,
  );
}

function readField<T>(field: Field<T>, entries: readonly T[]): FieldTable {
  const values = entries.map(field.valuesOf);
  const totals = new Map<string, number>();
  for (const value of values.flat()) totals.set(value, (totals.get(value) ?? 0) + 1);
  return { values, totals };
}

function keep<K, V>(known: Map<K, V>, key: K, make: () => V): V {
  const value = known.get(key) ?? make();
  known.set(key, value);
  return value;
}

/** Does once what holds for every view of these entries. Each part is done at its first use. */
export function prepareCollection<T>(
  description: CollectionDescription<T>,
  entries: readonly T[],
): PreparedCollection<T> {
  const { orders, nameOf, textsOf } = description;
  const sequences = new Map<string, readonly number[]>();
  const tables = new Map<Field<T>, FieldTable>();
  let findables: readonly Findable[] | null = null;
  return {
    description,
    entries,
    sequence(id) {
      const order = orders.find((known) => known.id === id) ?? orders[0];
      return keep(sequences, order.id, () => sortEntries(description, entries, order));
    },
    table: (field) => keep(tables, field, () => readField(field, entries)),
    findables() {
      findables ??= entries.map((entry) => toFindable(nameOf(entry), textsOf(entry)));
      return findables;
    },
  };
}

const nameIn = <T>({ nameValue }: Field<T>, value: string): string => nameValue?.(value) ?? value;

function compareValues<T>(field: Field<T>) {
  const { first = [] } = field;
  const rank = (value: string) => (first.includes(value) ? first.indexOf(value) : first.length);
  return (a: string, b: string): number =>
    rank(a) - rank(b) || compareLabels(nameIn(field, a), nameIn(field, b));
}

interface ActiveFilter<T> {
  readonly field: Field<T>;
  readonly table: FieldTable;
  readonly chosen: ReadonlySet<string>;
}

const readFilters = <T>(
  { description, table }: PreparedCollection<T>,
  { filters }: CollectionView,
): readonly ActiveFilter<T>[] =>
  description.filters.map((field) => ({
    field,
    table: table(field),
    chosen: new Set(filters[field.id] ?? []),
  }));

function findFailures<T>(filters: readonly ActiveFilter<T>[], place: number): readonly number[] {
  const failures: number[] = [];
  for (const [at, { chosen, table }] of filters.entries()) {
    if (chosen.size === 0 || table.values[place]?.some((value) => chosen.has(value))) continue;
    failures.push(at);
    if (failures.length > 1) break;
  }
  return failures;
}

function narrow<T>(
  prepared: PreparedCollection<T>,
  view: CollectionView,
  filters: readonly ActiveFilter<T>[],
) {
  const rankOf = createRanking(view.query);
  const findables = isSearching(view) ? prepared.findables() : [];
  const ranks = new Map<number, number>();
  const counts = filters.map(() => new Map<string, number>());
  const without = filters.map(() => 0);
  const count = (at: number, place: number): void => {
    without[at] = (without[at] ?? 0) + 1;
    const counted = counts[at];
    for (const value of filters[at]?.table.values[place] ?? []) {
      counted?.set(value, (counted.get(value) ?? 0) + 1);
    }
  };

  for (let place = 0; place < prepared.entries.length; place += 1) {
    const findable = findables[place];
    const rank = findable ? rankOf(findable) : 0;
    if (rank === null) continue;
    const [failure, another] = findFailures(filters, place);
    if (failure === undefined) {
      ranks.set(place, rank);
      for (const at of filters.keys()) count(at, place);
    } else if (another === undefined) count(failure, place);
  }
  return { ranks, counts, without };
}

function describeFilter<T>(
  { field, table: { totals }, chosen }: ActiveFilter<T>,
  counts: ReadonlyMap<string, number>,
  countWithout: number,
  { description: { limits }, entries }: PreparedCollection<T>,
): CollectionFilter {
  const values = [...new Set([...totals.keys(), ...chosen])]
    .sort(compareValues(field))
    .map((id) => ({
      id,
      name: nameIn(field, id),
      count: counts.get(id) ?? 0,
      isOn: chosen.has(id),
    }));
  const canNarrow = [...totals.values()].some((total) => total < entries.length);
  return {
    id: field.id,
    label: field.label,
    values,
    chosen: values.filter(({ isOn }) => isOn),
    countWithout,
    isOffered:
      !field.isAddressOnly && (chosen.size > 0 || (canNarrow && entries.length > limits.window)),
  };
}

interface PlacedGroup extends GroupName {
  readonly outer: GroupName | null;
  readonly places: readonly number[];
}

function groupPlaces<T>(
  { table }: PreparedCollection<T>,
  field: Field<T> | undefined,
  places: readonly number[],
): readonly PlacedGroup[] {
  if (!field) return places.length > 0 ? [{ id: "", name: "", outer: null, places }] : [];
  const { outer } = field;
  const groupOf = (of: Field<T>, place: number): string => table(of).values[place]?.[0] ?? "";
  const byValue = new Map<string, number[]>();
  for (const place of places) keep(byValue, groupOf(field, place), () => []).push(place);
  const outerOf = (value: string): string =>
    outer ? groupOf(outer, byValue.get(value)?.[0] ?? 0) : "";
  const compare = compareValues(field);
  const compareOuter = outer ? compareValues(outer) : () => 0;
  return [...byValue]
    .sort(([a], [b]) => compareOuter(outerOf(a), outerOf(b)) || compare(a, b))
    .map(([id, own]) => ({
      id,
      name: nameIn(field, id),
      outer: outer ? { id: outerOf(id), name: nameIn(outer, outerOf(id)) } : null,
      places: own,
    }));
}

/** The page numbers to offer, in at most seven places; null stands for pages that are left out. */
export function listPageNumbers(page: number, pageCount: number): readonly (number | null)[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (pageCount <= 7) return range(1, pageCount);
  if (page <= 4) return [...range(1, 5), null, pageCount];
  if (page >= pageCount - 3) return [1, null, ...range(pageCount - 4, pageCount)];
  return [1, null, ...range(page - 1, page + 1), null, pageCount];
}

function listOffers<T>(
  { description, entries }: PreparedCollection<T>,
  view: CollectionView,
): CollectionResult<T>["offers"] {
  const { limits, orders, groups } = description;
  const isLarge = entries.length > limits.glance;
  const isSearch = isSearching(view);
  const isOrdered = currentOrder(description, view) !== automaticOrder(description, view);
  const isRegrouped = currentGroup(description, view) !== automaticGroup(description, view);
  return {
    search: isLarge || isSearch,
    orders:
      isLarge || isOrdered
        ? [...(isSearch ? [{ id: BEST_MATCH, label: "Best match" }] : []), ...orders]
        : [],
    groups:
      groups.length > 0 && (isLarge || isRegrouped)
        ? [...groups, { id: NO_GROUP, label: "No groups" }]
        : [],
  };
}

/** What a view shows of a collection, and what the interface offers beside it. */
export function applyCollection<T>(
  prepared: PreparedCollection<T>,
  view: CollectionView,
): CollectionResult<T> {
  const { description, entries } = prepared;
  const { pageSize } = description;
  const filters = readFilters(prepared, view);
  const { ranks, counts, without } = narrow(prepared, view, filters);
  const order = currentOrder(description, view);
  const places = prepared.sequence(order).filter((place) => ranks.has(place));
  if (order === BEST_MATCH) places.sort((a, b) => (ranks.get(a) ?? 0) - (ranks.get(b) ?? 0));

  const group = currentGroup(description, view);
  const field = description.groups.find(({ id }) => id === group);
  const pageCount = Math.max(1, Math.ceil(places.length / pageSize));
  const page = Math.min(Math.max(1, view.page), pageCount);
  const start = (page - 1) * pageSize;
  let at = 0;
  const groups = groupPlaces(prepared, field, places).flatMap(({ places: own, ...names }) => {
    const shown = own.slice(Math.max(0, start - at), Math.max(0, start + pageSize - at));
    at += own.length;
    if (shown.length === 0) return [];
    return [{ ...names, count: own.length, entries: shown.flatMap((p) => entries[p] ?? []) }];
  });
  return {
    groups,
    total: entries.length,
    count: places.length,
    isNarrowed: isSearching(view) || filters.some(({ chosen }) => chosen.size > 0),
    filters: filters.map((filter, index) =>
      describeFilter(filter, counts[index] ?? new Map(), without[index] ?? 0, prepared),
    ),
    order,
    noteOf: description.orders.find(({ id }) => id === order)?.noteOf,
    group,
    page,
    pageCount,
    first: Math.min(start + 1, places.length),
    last: Math.min(start + pageSize, places.length),
    offers: listOffers(prepared, view),
  };
}
