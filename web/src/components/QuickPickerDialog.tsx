import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";

import { matchesSearchTerms, parseSearchTerms } from "../domain/filter.ts";
import type { PromptItem } from "../domain/types.ts";
import { scrollElementIntoView, useModalDialog } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";

const NOOP = () => {};

interface QuickPickerDialogProps {
  readonly open: boolean;
  readonly prompts: readonly PromptItem[];
  readonly selectedSlug: string;
  readonly inComposer: boolean;
  readonly showDeprecated: boolean;
  readonly onClose: () => void;
  readonly onSelect: (slug: string) => void;
}

function nextPickerIndex(key: string, current: number, total: number): number | null {
  if (total <= 0) return null;
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

export function QuickPickerDialog(props: QuickPickerDialogProps) {
  const { open, prompts, selectedSlug, inComposer, showDeprecated, onClose, onSelect } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const { dialogRef, requestClose } = useModalDialog({
    open: Boolean(open),
    onClose: onClose ?? NOOP,
  });

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    inputRef.current?.focus();
  }, [open]);

  const filtered = useMemo(() => {
    const terms = parseSearchTerms(query);
    return prompts.filter((p) => {
      if (!showDeprecated && p.status === "deprecated") return false;
      return matchesSearchTerms(
        [p.title, p.category, p.summary, ...p.params.map((x) => x.name)],
        terms,
      );
    });
  }, [prompts, query, showDeprecated]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1;
  const activeOptionId = safeIndex >= 0 ? `picker-opt-${filtered[safeIndex]?.slug}` : undefined;
  const trimmedQuery = query.trim();

  function selectIndex(index: number) {
    setActiveIndex(index);
    const slug = filtered[index]?.slug;
    if (!slug) return;
    const el = listRef.current?.querySelector<HTMLElement>(`#picker-opt-${slug}`);
    scrollElementIntoView(el ?? null, "nearest");
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const next = nextPickerIndex(event.key, Math.max(safeIndex, 0), filtered.length);
    if (next !== null) {
      event.preventDefault();
      selectIndex(next);
      return;
    }
    if (event.key === "Enter" && safeIndex >= 0) {
      const target = filtered[safeIndex];
      if (!target) return;
      event.preventDefault();
      onSelect(target.slug);
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pickerDialogTitle"
      style={{ width: "min(580px, calc(100vw - 24px))" }}
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="pickerDialogTitle">Jump to prompt</h2>
            <p>Search by title, category, or parameter name.</p>
          </div>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close picker"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          <div className="search-wrap">
            <label htmlFor="pickerSearchInput" className="sr-only">
              Filter prompts
            </label>
            <span className="search-icon">
              <Icon name="search" small />
            </span>
            <input
              ref={inputRef}
              id="pickerSearchInput"
              type="search"
              role="combobox"
              aria-expanded={filtered.length > 0}
              aria-controls={filtered.length > 0 ? "pickerListbox" : undefined}
              aria-autocomplete="list"
              aria-activedescendant={activeOptionId}
              autoComplete="off"
              spellCheck={false}
              className="input"
              placeholder="Type to jump to any prompt…"
              value={query}
              onKeyDown={handleInputKeyDown}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
            />
          </div>

          {filtered.length > 0 ? (
            <div
              ref={listRef}
              id="pickerListbox"
              role="listbox"
              aria-label="Matching prompts"
              className="prompt-list"
              style={{ maxHeight: 360, overflowY: "auto" }}
            >
              {filtered.map((p, idx) => {
                const active = inComposer && p.slug === selectedSlug;
                const isHighlighted = idx === safeIndex;
                return (
                  <button
                    key={p.slug}
                    id={`picker-opt-${p.slug}`}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    tabIndex={-1}
                    className={`prompt-row quick-picker-row prompt-row-select ${active ? "active" : ""} ${isHighlighted ? "is-active" : ""}`.trim()}
                    style={{ flex: "0 0 auto" }}
                    onMouseMove={(e) => {
                      if ((e.movementX !== 0 || e.movementY !== 0) && idx !== safeIndex) {
                        setActiveIndex(idx);
                      }
                    }}
                    onClick={() => {
                      onSelect(p.slug);
                      onClose();
                    }}
                  >
                    <span className="prompt-row-title">{p.title}</span>
                    <span className="prompt-row-meta">
                      {p.category} · {p.summary}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" role="status" aria-live="polite">
              <span>
                {trimmedQuery ? `No prompts match "${trimmedQuery}".` : "No prompts available."}
              </span>
              {trimmedQuery ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                >
                  Clear search
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
