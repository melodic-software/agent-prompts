import { type ReactNode, useRef } from "react";

import { chooseValues, showAll, showPage } from "../domain/collectionView.ts";
import { describeChosen, describeMiss, describeNumber } from "../domain/collectionWords.ts";
import { CollectionPages } from "./CollectionPages.tsx";
import { CollectionTools } from "./CollectionTools.tsx";
import type { Collection } from "./useCollection.ts";

interface MissProps<T> {
  readonly collection: Collection<T>;
  readonly onReturn: () => void;
}

function CollectionMiss<T>({ collection, onReturn }: MissProps<T>) {
  const { noun, asked, view, result, isNarrowedHere, change } = collection;
  const helpful = result.filters.filter(
    ({ chosen, countWithout }) => chosen.length > 0 && countWithout > 0,
  );
  const act = (step: () => void) => () => {
    onReturn();
    step();
  };
  return (
    <div className="collection-miss">
      <p>{describeMiss(view.query, noun)}</p>
      <div>
        {helpful.map((filter) => {
          const words = `Without “${describeChosen(filter)}”: ${describeNumber(filter.countWithout, noun)}`;
          return filter.id in asked.filters ? (
            <a key={filter.id} className="button" href={asked.hrefWithout(filter.id)}>
              {words}
            </a>
          ) : (
            <button
              key={filter.id}
              type="button"
              className="button"
              onClick={act(() => change(chooseValues(view, filter.id, [])))}
            >
              {words}
            </button>
          );
        })}
        {isNarrowedHere ? (
          <button type="button" className="button" onClick={act(() => change(showAll(view)))}>
            {asked.hrefToAll ? "Clear search and filters" : `Show all ${noun.many}`}
          </button>
        ) : null}
        {asked.hrefToAll ? (
          <a className="button" href={asked.hrefToAll}>
            Show all {noun.many}
          </a>
        ) : null}
      </div>
    </div>
  );
}

interface CollectionSectionProps<T> {
  readonly collection: Collection<T>;
  readonly head: ReactNode;
  readonly children: ReactNode;
}

/** A page that shows a collection: its head with the line of tools, its groups, and the way to other pages. */
export function CollectionSection<T>({ collection, head, children }: CollectionSectionProps<T>) {
  const { noun, view, result, change } = collection;
  const countRef = useRef<HTMLParagraphElement>(null);
  const returnToStart = () => countRef.current?.focus();
  return (
    <>
      <div className="collection-sheet">
        {head}
        {result.total > 0 ? <CollectionTools collection={collection} countRef={countRef} /> : null}
      </div>
      <div className="collection-bands">{children}</div>
      {result.count === 0 && result.total > 0 ? (
        <CollectionMiss collection={collection} onReturn={returnToStart} />
      ) : null}
      <CollectionPages
        many={noun.many}
        result={result}
        onTurn={(page) => {
          returnToStart();
          change(showPage(view, page));
        }}
      />
    </>
  );
}
