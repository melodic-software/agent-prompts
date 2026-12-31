import { type KeyboardEvent, useMemo, useRef, useState } from "react";

import { Icon } from "../controls/Icons.tsx";
import { TAB_STARTS } from "../domain/addresses.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { findNearest, type SearchHit as Hit, search } from "../domain/search.ts";
import {
  indexLibrary,
  indexOwnItems,
  indexSettings,
  SEARCH_KINDS,
  type SearchIndex,
} from "../domain/searchIndex.ts";
import { parseSlugListInput } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { manifest } from "../library.ts";
import { EarlierCopies } from "./EarlierCopies.tsx";
import { SearchHit } from "./SearchHit.tsx";
import { SETTING_ENTRIES } from "./settingEntries.ts";

const FIRST_HITS = 20;

let libraryIndex: SearchIndex | null = null;
function indexOnce(): SearchIndex {
  libraryIndex ??= [...indexLibrary(manifest), ...indexSettings(SETTING_ENTRIES)];
  return libraryIndex;
}

function useIndex(): SearchIndex {
  const { allPrompts, vocab, cards, universalProfile, customProfiles } = useApp();
  const { localVocabs, customVocabPresets } = vocab;
  const { temporaryRules } = cards;
  return useMemo(
    () => [
      ...indexOwnItems(
        {
          localPrompts: allPrompts.filter(({ isLocal }) => isLocal),
          localVocabs,
          customVocabPresets,
          temporaryRules,
          universalProfile,
          customProfiles,
        },
        manifest,
      ),
      ...indexOnce(),
    ],
    [allPrompts, localVocabs, customVocabPresets, temporaryRules, universalProfile, customProfiles],
  );
}

function usePastedLists(query: string) {
  const { allVocabs } = useApp().vocab;
  return useMemo(() => {
    const { matched, unknown } = parseSlugListInput(query, allVocabs);
    return matched.length > 1 && matched.length >= unknown.length ? { matched, unknown } : null;
  }, [query, allVocabs]);
}

function PastedLists({ query }: { readonly query: string }) {
  const { lists, go } = useApp();
  const pasted = usePastedLists(query);
  if (!pasted) return null;
  const { matched, unknown } = pasted;
  return (
    <div className="hit pasted">
      <button
        type="button"
        className="hit-words"
        data-hit=""
        onClick={() => {
          lists.setOn(
            matched.map(({ slug }) => slug),
            true,
          );
          go(TAB_STARTS.vocabulary);
        }}
      >
        <span className="hit-name">Switch on these {pluralizeLists(matched.length)}</span>
        <span className="hit-purpose">{matched.map(({ title }) => title).join(", ")}</span>
      </button>
      {unknown.length > 0 ? <p className="muted small">Not found: {unknown.join(", ")}</p> : null}
    </div>
  );
}

interface FirstLineProps {
  readonly query: string;
  readonly onType: (query: string) => void;
}

function FirstLine({ query, onType }: FirstLineProps) {
  const { closeWindow } = useApp();
  return (
    <div className="search-field">
      <Icon name="search" />
      <input
        type="search"
        aria-label="Search"
        placeholder="Prompts, cards, rules, lists, guides"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => onType(event.target.value)}
      />
      <button type="button" className="text-button" onClick={closeWindow}>
        Close
      </button>
    </div>
  );
}

function describeResult(total: number, nearest: number): string {
  if (total > 0) return `${total} hit${total === 1 ? "" : "s"}`;
  return nearest > 0
    ? "Nothing has all these words. Nearest:"
    : "Nothing on this page has these words.";
}

/** One window for everything that can be opened or copied. */
export function SearchWindow({ query: asked = "" }: { readonly query?: string | undefined }) {
  const { closeWindow, copies, announcement } = useApp();
  const [query, setQuery] = useState(asked);
  const [limit, setLimit] = useState(FIRST_HITS);
  const [marked, setMarked] = useState(0);
  const [saidBefore] = useState(announcement.text);
  const box = useRef<HTMLDivElement>(null);
  const index = useIndex();
  const typed = query.trim();
  const { hits, total } = useMemo(() => search(index, typed, { limit }), [index, typed, limit]);
  const nearest = useMemo(
    () => (typed && total === 0 ? findNearest(index, typed, SEARCH_KINDS) : []),
    [index, typed, total],
  );
  const shown: readonly Hit[] = hits.length > 0 ? hits : nearest;
  const type = (next: string) => {
    setQuery(next);
    setLimit(FIRST_HITS);
    setMarked(0);
  };

  function moveOrOpen(event: KeyboardEvent) {
    const rows = Array.from(box.current?.querySelectorAll<HTMLElement>("[data-hit]") ?? []);
    const at = rows.findIndex((row) => row.closest(".hit")?.contains(document.activeElement));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = at + (event.key === "ArrowDown" ? 1 : -1);
      if (next < 0) box.current?.querySelector("input")?.focus();
      else rows[Math.min(next, rows.length - 1)]?.focus();
    } else if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      if (typed) box.current?.querySelector<HTMLElement>("[data-marked] [data-hit]")?.click();
    }
  }

  const count = typed ? describeResult(total, nearest.length) : "";
  const hasCopies = copies.recent.length > 0;
  const idle = hasCopies ? "Earlier copies" : "Type a name or any word.";
  const message = announcement.text === saidBefore ? "" : announcement.text;
  return (
    <Dialog
      title="Search"
      name="search-window"
      hasOwnHead
      onClose={closeWindow}
      onKeyDown={moveOrOpen}
    >
      <div ref={box} className="search window-body">
        <FirstLine query={query} onType={type} />
        <p className="search-said" role="status">
          {message || count || idle}
        </p>
        <div className="search-results">
          <PastedLists query={query} />
          {typed ? (
            <ul className="hits">
              {shown.map((hit, place) => (
                <SearchHit
                  key={[hit.item.kind, hit.item.id, hit.item.section?.id].join(" ")}
                  hit={hit}
                  query={typed}
                  isMarked={place === marked}
                  onMark={() => setMarked(place)}
                />
              ))}
            </ul>
          ) : hasCopies ? (
            <EarlierCopies marked={marked} onMark={setMarked} />
          ) : null}
          {total > hits.length ? (
            <button type="button" className="text-button" onClick={() => setLimit(total)}>
              Show all {total}
            </button>
          ) : null}
        </div>
        <p className="search-keys">Enter opens · Ctrl+Shift+C copies · Esc closes</p>
      </div>
    </Dialog>
  );
}
