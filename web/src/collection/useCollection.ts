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
  readView,
} from "../domain/collectionView.ts";

/** The filters that the address of the page sets. To end one is to go to another address. */
export interface AskedFilters {
  readonly filters: ChosenFilters;
  readonly hrefWithout: (filter: string) => string;
  readonly hrefToAll: string;
}

const NOTHING_ASKED: AskedFilters = { filters: {}, hrefWithout: () => "", hrefToAll: "" };

interface Options<T> {
  readonly description: CollectionDescription<T>;
  readonly entries: readonly T[];
  readonly written: string;
  readonly onWrite: (written: string) => void;
  readonly asked?: AskedFilters;
}

export interface Collection<T> {
  readonly noun: CollectionDescription<T>["noun"];
  readonly asked: AskedFilters;
  readonly view: CollectionView;
  readonly result: CollectionResult<T>;
  /** Words or filters were set on the page itself, beside those of the address. */
  readonly isNarrowedHere: boolean;
  readonly change: (next: CollectionView) => void;
}

/** What is shown of a collection, and the one way to change it. */
export function useCollection<T>(options: Options<T>): Collection<T> {
  const { description, entries, written, onWrite, asked = NOTHING_ASKED } = options;
  const recall = () => ({ written, view: readView(description, written) });
  const [kept, setKept] = useState(recall);
  const current = kept.written === written ? kept : recall();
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
      const text = formatView(description, next);
      setKept({ written: text, view: next });
      if (text !== written) onWrite(text);
    },
  };
}
