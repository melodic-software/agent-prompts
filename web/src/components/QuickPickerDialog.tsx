import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";

import { matchesSearchTerms, parseSearchTerms } from "../domain/filter.ts";
import type { PromptItem } from "../domain/types.ts";
import { scrollElementIntoView, useModalDialog } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SearchEmptyState } from "./SearchEmptyState.tsx";
import { SearchField } from "./SearchField.tsx";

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

  const { dialogRef, requestClose } = useModalDialog({ open, onClose });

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

  const safeIndex = Math.min(activeIndex, filtered.length - 1);
  const activeOption = filtered[safeIndex];

  function changeQuery(next: string) {
    setQuery(next);
    setActiveIndex(0);
  }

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
    if (event.key === "Enter" && activeOption) {
      event.preventDefault();
      onSelect(activeOption.slug);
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
          <SearchField
            id="pickerSearchInput"
            label="Filter prompts"
            placeholder="Type to jump to any prompt…"
            value={query}
            inputRef={inputRef}
            inputProps={{
              role: "combobox",
              "aria-expanded": filtered.length > 0,
              "aria-controls": filtered.length > 0 ? "pickerListbox" : undefined,
              "aria-autocomplete": "list",
              "aria-activedescendant": activeOption && `picker-opt-${activeOption.slug}`,
              onKeyDown: handleInputKeyDown,
            }}
            onChange={changeQuery}
          />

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
            <SearchEmptyState
              noun="prompts"
              query={query}
              clearLabel="Clear search"
              onClear={() => {
                changeQuery("");
                inputRef.current?.focus();
              }}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
