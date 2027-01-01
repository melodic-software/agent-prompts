export interface Field<T> {
  readonly id: string;
  readonly label: string;
  readonly valuesOf: (entry: T) => readonly string[];
  readonly nameValue?: (value: string) => string;
  readonly first?: readonly string[];
  readonly outer?: Field<T>;
  readonly isAddressOnly?: boolean;
}

export interface Order<T> {
  readonly id: string;
  readonly label: string;
  readonly by: (entry: T) => string | number;
  readonly isDescending?: boolean;
  readonly noteOf?: (entry: T) => string;
}

interface CollectionLimits {
  readonly glance: number;
  readonly window: number;
}

export interface CollectionDescription<T> {
  readonly noun: { readonly one: string; readonly many: string };
  readonly nameOf: (entry: T) => string;
  readonly textsOf: (entry: T) => readonly string[];
  readonly orders: readonly [Order<T>, ...(readonly Order<T>[])];
  readonly filters: readonly Field<T>[];
  readonly groups: readonly Field<T>[];
  readonly isGrouped?: boolean;
  readonly limits: CollectionLimits;
  readonly pageSize: number;
}
