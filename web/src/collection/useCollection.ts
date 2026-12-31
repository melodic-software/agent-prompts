import { useMemo, useState } from "react";

import type { CollectionDescription } from "../domain/collectionDescription.ts";
import {
  applyCollection,
  type CollectionResult,
  prepareCollection,
} from "../domain/collectionResult.ts";
import {
  type ChosenFilters,
  type CollectionView,
  formatView,
  isSearching,
} from "../domain/collectionView.ts";

export interface AskedFilters {
  readonly filters: ChosenFilters;
  readonly hrefWithout: (filter: string) => string;
  readonly hrefToAll: string;
}

const NOTHING_ASKED: AskedFilters = { filters: {}, hrefWithout: () => "", hrefToAll: "" };

interface Options<T> {
  readonly description: CollectionDescription<T>;
  readonly entries: readonly T[];
  readonly view: CollectionView;
  readonly onChange: (view: CollectionView) => void;
  readonly asked?: AskedFilters;
}

export interface Collection<T> {
  readonly noun: CollectionDescription<T>["noun"];
  readonly asked: AskedFilters;
  readonly view: CollectionView;
  readonly result: CollectionResult<T>;
  readonly isNarrowedHere: boolean;
  readonly change: (next: CollectionView) => void;
}

export function useCollection<T>(options: Options<T>): Collection<T> {
  const { description, entries, view: opened, onChange, asked = NOTHING_ASKED } = options;
  const address = formatView(description, opened);
  const recall = () => ({ address, view: opened });
  const [kept, setKept] = useState(recall);
  const current = kept.address === address ? kept : recall();
  if (current !== kept) setKept(current);
  const { view } = current;
  const prepared = useMemo(() => prepareCollection(description, entries), [description, entries]);
  const result = useMemo(
    () => applyCollection(prepared, { ...view, filters: { ...view.filters, ...asked.filters } }),
    [prepared, view, asked],
  );
  return {
    noun: description.noun,
    asked,
    view,
    result,
    isNarrowedHere: isSearching(view) || Object.keys(view.filters).length > 0,
    change(next) {
      const nextAddress = formatView(description, next);
      setKept({ address: nextAddress, view: next });
      if (nextAddress !== address) onChange(next);
    },
  };
}
