/** A property of the entries by which they are filtered or grouped. */
export interface Field<T> {
  /** Also its name where a view is written down. */
  readonly id: string;
  readonly label: string;
  /** The first value is the one that groups. */
  readonly valuesOf: (entry: T) => readonly string[];
  /** The visible name of a value; without it, the value itself. */
  readonly nameValue?: (value: string) => string;
  /** Values that stand first, in this order. The others follow from A to Z. */
  readonly first?: readonly string[];
  /** The wider groups around the groups of this field. */
  readonly outer?: Field<T>;
  /** Set by addresses only, because the interface offers another filter for the same purpose. */
  readonly isAddressOnly?: boolean;
}

export interface Order<T> {
  readonly id: string;
  readonly label: string;
  /** Equal entries stand from A to Z. */
  readonly by: (entry: T) => string | number;
  readonly isDescending?: boolean;
  /** What the order goes by, shown at each entry when it is not the name. */
  readonly noteOf?: (entry: T) => string;
}

interface CollectionLimits {
  readonly glance: number;
  readonly window: number;
}

/** How one kind of thing is searched, ordered, filtered, grouped and divided. */
export interface CollectionDescription<T> {
  readonly noun: { readonly one: string; readonly many: string };
  readonly nameOf: (entry: T) => string;
  /** Texts beside the name in which the typed words are looked for. */
  readonly textsOf: (entry: T) => readonly string[];
  /** The first one holds at the start. */
  readonly orders: readonly [Order<T>, ...(readonly Order<T>[])];
  readonly filters: readonly Field<T>[];
  readonly groups: readonly Field<T>[];
  /** Starts with the first of the groups. */
  readonly isGrouped?: boolean;
  readonly limits: CollectionLimits;
  /** Entries on one page; a collection up to it has no pages. */
  readonly pageSize: number;
}
