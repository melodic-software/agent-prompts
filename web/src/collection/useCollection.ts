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
import { mapRecord, readSessionJson, writeSessionJson } from "../state/tabState.ts";

const VIEWS_KEY = "agent_prompts_collections_v1";

const readViews = () =>
  mapRecord(readSessionJson(VIEWS_KEY), (view) => (typeof view === "string" ? view : ""));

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
  readonly address: string;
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
  const { description, entries, address, asked = NOTHING_ASKED } = options;
  const recall = () => ({ address, view: readView(description, readViews()[address] ?? "") });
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
      setKept({ address, view: next });
      writeSessionJson(VIEWS_KEY, { ...readViews(), [address]: formatView(description, next) });
    },
  };
}
