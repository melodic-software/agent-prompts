import { type KeyboardEvent, useDeferredValue, useMemo, useRef, useState } from "react";

import { TAB_STARTS } from "../domain/addresses.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import {
  indexLibrary,
  indexOwnItems,
  indexSettings,
  type SearchIndex,
  type SearchKind,
} from "../domain/searchIndex.ts";
import { parseSlugListInput } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { useMediaQuery } from "../frame/useMediaQuery.ts";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { KIND } from "../look/look.ts";
import { isComposingEvent } from "../state/useAppShortcuts.ts";
import { EarlierCopies } from "./EarlierCopies.tsx";
import { type GroupedHits, groupHits, keyOfHit } from "./groupHits.ts";
import { HitGroup } from "./HitGroup.tsx";
import { KIND_SIGNS } from "./hitLooks.ts";
import { SearchHit } from "./SearchHit.tsx";
import { SearchPreview } from "./SearchPreview.tsx";
import { SETTING_ENTRIES } from "./settingEntries.ts";

const WIDE = "(width >= 1000px)";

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

const PASTED = "pasted";
const LIST_MARK = /[,;]/;

function usePastedLists(query: string) {
  const { allVocabs } = useApp().vocab;
  return useMemo(() => {
    if (!LIST_MARK.test(query)) return null;
    const { matched, unknown } = parseSlugListInput(query, allVocabs);
    return matched.length > 1 && matched.length >= unknown.length ? { matched, unknown } : null;
  }, [query, allVocabs]);
}

interface PastedListsProps {
  readonly pasted: NonNullable<ReturnType<typeof usePastedLists>>;
  readonly isMarked: boolean;
  readonly onMark: () => void;
}

function PastedLists({ pasted, isMarked, onMark }: PastedListsProps) {
  const { lists, go } = useApp();
  const { matched, unknown } = pasted;
  return (
    <div className="hit pasted" data-marked={isMarked || undefined}>
      <button
        type="button"
        className="hit-words"
        data-hit=""
        onPointerMove={onMark}
        onFocus={onMark}
        onClick={() => {
          lists.setOn(
            matched.map(({ slug }) => slug),
            true,
          );
          go(TAB_STARTS.vocabulary);
        }}
      >
        <span className="hit-sign" data-hue={KIND.vocabulary.hue}>
          <Icon name={KIND.vocabulary.icon} />
        </span>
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
      <button type="button" className="icon-button" aria-label="Close" onClick={closeWindow}>
        <Icon name="close" />
      </button>
    </div>
  );
}

function describeResult({ total, groups }: GroupedHits): string {
  if (total > 0) return `${total} hit${total === 1 ? "" : "s"}`;
  return groups.length > 0
    ? "Nothing has all these words. Nearest:"
    : "Nothing on this page has these words.";
}

interface ResultsProps {
  readonly found: GroupedHits;
  readonly query: string;
  readonly marked: string | undefined;
  readonly open: readonly SearchKind[];
  readonly onMark: (key: string) => void;
  readonly onOpen: (open: readonly SearchKind[]) => void;
}

function Results({ found, query, marked, open, onMark, onOpen }: ResultsProps) {
  return found.groups.map(({ kind, hits, total }) => {
    const { look, title } = KIND_SIGNS[kind];
    const isOpen = open.includes(kind);
    return (
      <HitGroup
        key={kind}
        look={look}
        title={title}
        count={total}
        tools={
          isOpen || total > hits.length ? (
            <button
              type="button"
              className="quiet-button"
              aria-expanded={isOpen}
              aria-label={`Show all ${title.toLowerCase()}`}
              onClick={() => onOpen(isOpen ? open.filter((k) => k !== kind) : [...open, kind])}
            >
              {isOpen ? "Show fewer" : "Show all"}
            </button>
          ) : null
        }
      >
        {hits.map((hit) => {
          const key = keyOfHit(hit);
          return (
            <SearchHit
              key={key}
              hit={hit}
              query={query}
              isMarked={key === marked}
              onMark={() => onMark(key)}
            />
          );
        })}
      </HitGroup>
    );
  });
}

const STEPS: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

const isInPreview = (target: EventTarget): boolean =>
  target instanceof Element && target.closest(".search-preview") !== null;

const hitAround = (element: Element): Element => element.closest(".hit") ?? element;

function moveFocus(box: HTMLElement, step: number): void {
  const start = hitAround(document.activeElement ?? box);
  const { DOCUMENT_POSITION_FOLLOWING: after, DOCUMENT_POSITION_PRECEDING: before } = start;
  const rows = Array.from(box.querySelectorAll<HTMLElement>("[data-hit]"));
  const rowsOn = (side: number) =>
    rows.filter((row) => (start.compareDocumentPosition(hitAround(row)) & side) !== 0);
  const next =
    step > 0
      ? (rowsOn(after)[0] ?? rows.at(-1))
      : (rowsOn(before).at(-1) ?? box.querySelector("input"));
  next?.focus();
}

export function SearchWindow({ query: asked = "" }: { readonly query?: string | undefined }) {
  const { closeWindow, copies, announcement } = useApp();
  const [query, setQuery] = useState(asked);
  const [open, setOpen] = useState<readonly SearchKind[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [heard, setHeard] = useState(announcement.id);
  const box = useRef<HTMLDivElement>(null);
  const isWide = useMediaQuery(WIDE);
  const index = useIndex();
  const typed = query.trim();
  const found = useMemo(() => groupHits(index, typed, open), [index, typed, open]);
  const pasted = usePastedLists(query);
  const hits = found.groups.flatMap((group) => group.hits);
  const shown = typed
    ? [...(pasted ? [PASTED] : []), ...hits.map(keyOfHit)]
    : copies.recent.map(({ id }) => id);
  const marked = shown.find((key) => key === chosen) ?? shown[0];
  const previewed = useDeferredValue(hits.find((hit) => keyOfHit(hit) === marked));
  const type = (next: string) => {
    setQuery(next);
    setOpen([]);
    setChosen(null);
    setHeard(announcement.id);
  };

  const openMarked = () => {
    if (typed) box.current?.querySelector<HTMLElement>("[data-marked] [data-hit]")?.click();
  };
  const moveOrOpen = (event: KeyboardEvent) => {
    if (!box.current || isInPreview(event.target) || isComposingEvent(event.nativeEvent)) return;
    const step = STEPS[event.key];
    const opens = event.key === "Enter" && event.target instanceof HTMLInputElement;
    if (step === undefined && !opens) return;
    event.preventDefault();
    if (step === undefined) openMarked();
    else moveFocus(box.current, step);
  };

  const message = announcement.id === heard ? "" : announcement.text;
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
          {message || (typed ? describeResult(found) : "Type a name or any word.")}
        </p>
        <div className="search-columns">
          <div className="search-results">
            {pasted ? (
              <PastedLists
                pasted={pasted}
                isMarked={marked === PASTED}
                onMark={() => setChosen(PASTED)}
              />
            ) : null}
            {typed ? (
              <Results
                found={found}
                query={typed}
                marked={marked}
                open={open}
                onMark={setChosen}
                onOpen={setOpen}
              />
            ) : copies.recent.length > 0 || copies.canRestore ? (
              <EarlierCopies marked={marked} onMark={setChosen} />
            ) : null}
          </div>
          {isWide && typed && previewed ? <SearchPreview hit={previewed} /> : null}
        </div>
        <p className="search-keys">Enter opens · Ctrl+Shift+C copies · Esc closes</p>
      </div>
    </Dialog>
  );
}
