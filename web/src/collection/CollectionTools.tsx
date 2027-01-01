import type { ReactNode, RefObject } from "react";

import type { CollectionFilter } from "../domain/collectionResult.ts";
import { chooseValues, groupBy, orderBy, searchFor, showAll } from "../domain/collectionView.ts";
import { describeChosen, describeResult, nameChosen } from "../domain/collectionWords.ts";
import { Icon } from "../look/Icon.tsx";
import type { Collection } from "./useCollection.ts";

interface ChoiceProps {
  readonly label: string;
  readonly value: string;
  readonly isOn?: boolean;
  readonly onChoose: (id: string) => void;
  readonly children: ReactNode;
}

function Choice({ label, value, isOn = false, onChoose, children }: ChoiceProps) {
  return (
    <label className="collection-choice" data-on={isOn || undefined}>
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={(event) => onChoose(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

const toOptions = (offers: readonly { readonly id: string; readonly label: string }[]) =>
  offers.map(({ id, label }) => (
    <option key={id} value={id}>
      {label}
    </option>
  ));

interface FilterProps {
  readonly filter: CollectionFilter;
  readonly onChoose: (values: readonly string[]) => void;
}

function Filter({ filter, onChoose }: FilterProps) {
  const { label, values, chosen, countWithout } = filter;
  const together = chosen.map(({ id }) => id).join(",");
  return (
    <Choice
      label={label}
      value={together}
      isOn={chosen.length > 0}
      onChoose={(id) => onChoose(id ? [id] : [])}
    >
      <option value="">All ({countWithout})</option>
      {chosen.length > 1 ? <option value={together}>{nameChosen(filter)}</option> : null}
      {values.map(({ id, name, count, isOn }) => (
        <option key={id} value={id} disabled={count === 0 && !isOn}>
          {name} ({count})
        </option>
      ))}
    </Choice>
  );
}

interface CollectionToolsProps<T> {
  readonly collection: Collection<T>;
  readonly countRef: RefObject<HTMLParagraphElement | null>;
}

export function CollectionTools<T>({ collection, countRef }: CollectionToolsProps<T>) {
  const { noun, asked, view, result, isNarrowedHere, change } = collection;
  const { offers, filters } = result;
  const own = filters.filter(({ id, isOffered }) => isOffered && !(id in asked.filters));
  const fixed = filters.filter(({ id, chosen }) => id in asked.filters && chosen.length > 0);
  return (
    <search className="collection-tools" aria-label={`Find ${noun.many}`}>
      {offers.search ? (
        <span className="collection-search">
          <Icon name="search" />
          <input
            type="search"
            autoComplete="off"
            spellCheck={false}
            aria-label={`Search ${noun.many}`}
            placeholder={`Search ${noun.many}`}
            value={view.query}
            onChange={(event) => change(searchFor(view, event.target.value))}
          />
        </span>
      ) : null}
      {fixed.map((filter) => (
        <a key={filter.id} className="collection-chip" href={asked.hrefWithout(filter.id)}>
          <span className="unseen">Remove the filter </span>
          {describeChosen(filter)}
          <Icon name="close" />
        </a>
      ))}
      {own.map((filter) => (
        <Filter
          key={filter.id}
          filter={filter}
          onChoose={(values) => change(chooseValues(view, filter.id, values))}
        />
      ))}
      {offers.orders.length > 0 ? (
        <Choice
          label="Sort"
          value={result.order}
          onChoose={(order) => change(orderBy(view, order))}
        >
          {toOptions(offers.orders)}
        </Choice>
      ) : null}
      {offers.groups.length > 0 ? (
        <Choice
          label="Group"
          value={result.group}
          onChoose={(group) => change(groupBy(view, group))}
        >
          {toOptions(offers.groups)}
        </Choice>
      ) : null}
      <span className="collection-count">
        <p role="status" tabIndex={-1} ref={countRef}>
          {describeResult(result, noun)}
        </p>
        {isNarrowedHere ? (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              countRef.current?.focus();
              change(showAll(view));
            }}
          >
            {fixed.length > 0 ? "Clear" : "Show all"}
          </button>
        ) : null}
      </span>
    </search>
  );
}
