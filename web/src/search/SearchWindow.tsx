import { type KeyboardEvent, useMemo, useRef, useState } from "react";

import { TAB_STARTS } from "../domain/addresses.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { parseSlugListInput } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { useMediaQuery } from "../frame/useMediaQuery.ts";
import { Icon } from "../look/Icon.tsx";
import { KIND } from "../look/look.ts";
import { isComposingEvent } from "../state/useAppShortcuts.ts";
import { EarlierCopies } from "./EarlierCopies.tsx";
import { ALL_CLOSED, describeHits, Hits, Preview, useShown } from "./Hits.tsx";

const WIDE = "(width >= 1000px)";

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
        placeholder="Name it, or describe what you mean"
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
  const [open, setOpen] = useState(ALL_CLOSED);
  const [chosen, setChosen] = useState<string | null>(null);
  const [heard, setHeard] = useState(announcement.id);
  const box = useRef<HTMLDivElement>(null);
  const isWide = useMediaQuery(WIDE);
  const typed = query.trim();
  const shown = useShown(typed, open);
  const pasted = usePastedLists(query);
  const keys = typed
    ? [...(pasted ? [PASTED] : []), ...shown.keys]
    : copies.recent.map(({ id }) => id);
  const marked = keys.find((key) => key === chosen) ?? keys[0];
  const type = (next: string) => {
    setQuery(next);
    setOpen(ALL_CLOSED);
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
          {message || (typed ? describeHits(shown) : "Type a name or a description.")}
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
              <Hits
                shown={shown}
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
          {isWide && typed ? <Preview shown={shown} marked={marked} /> : null}
        </div>
        <p className="search-keys">Enter opens · Ctrl+Shift+C copies · Esc closes</p>
      </div>
    </Dialog>
  );
}
