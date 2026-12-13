import { useEffect, useRef, useState } from "react";

import { filterAndSortPrompts, getCategories, paginateItems } from "../domain/filter.ts";
import { formatInlineCodeHtml } from "../domain/markdown.ts";
import type { Profile, PromptItem, SortMode } from "../domain/types.ts";

import { Icon } from "./Icons.tsx";

interface CatalogViewProps {
  readonly prompts: readonly PromptItem[];
  readonly activeProfile: Profile;
  readonly search: string;
  readonly category: string;
  readonly sort: SortMode;
  readonly showDeprecated: boolean;
  readonly page: number;
  readonly pageSize: number;
  readonly pinned: ReadonlySet<string>;
  readonly onSearchChange: (value: string) => void;
  readonly onCategoryChange: (value: string) => void;
  readonly onSortChange: (value: SortMode) => void;
  readonly onToggleDeprecated: () => void;
  readonly onPageChange: (page: number) => void;
  readonly onOpenPrompt: (slug: string) => void;
  readonly onTogglePin: (slug: string) => void;
  readonly onQuickCopy: (item: PromptItem) => Promise<void>;
  readonly onNewLocalPrompt: () => void;
  readonly onClearFilters: () => void;
}

export function CatalogView(props: CatalogViewProps) {
  const {
    prompts,
    activeProfile,
    search,
    category,
    sort,
    showDeprecated,
    page,
    pageSize,
    pinned,
    onSearchChange,
    onCategoryChange,
    onSortChange,
    onToggleDeprecated,
    onPageChange,
    onOpenPrompt,
    onTogglePin,
    onQuickCopy,
    onNewLocalPrompt,
    onClearFilters,
  } = props;

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!optionsOpen) return;
    function onDocClick(event: MouseEvent) {
      if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
        setOptionsOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOptionsOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [optionsOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const filtered = filterAndSortPrompts({
    prompts,
    search,
    category,
    sort,
    showDeprecated,
    pinned,
  });
  const categories = getCategories(prompts, pinned);
  const hasDeprecatedItems = prompts.some((p) => p.status === "deprecated");
  const paged = paginateItems(filtered, page, pageSize);

  function handleQuickCopy(item: PromptItem) {
    void onQuickCopy(item).then(() => {
      setCopiedSlug(item.slug);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedSlug(null), 1500);
    });
  }

  return (
    <div className="catalog-shell">
      <div className="catalog-hero">
        <div>
          <h1 className="page-h1">Prompt library</h1>
          <p className="page-sub">
            Click any card to customize, or hit <strong>Copy</strong> to copy immediately with your{" "}
            <strong>{activeProfile.name}</strong> defaults.
          </p>
        </div>
        <span className="field-hint tabular">
          {filtered.length} prompt{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="catalog-toolbar">
        <div className="search-wrap catalog-search-box">
          <label htmlFor="catalogSearch" className="sr-only">
            Search prompts
          </label>
          <span className="search-icon">
            <Icon name="search" small />
          </span>
          <input
            id="catalogSearch"
            type="search"
            autoComplete="off"
            spellCheck={false}
            className="input"
            placeholder="Search title, category, or parameter…"
            value={search}
            data-testid="search-input"
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <span className="search-kbd" aria-hidden="true">
            /
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onNewLocalPrompt}
        >
          <Icon name="plus" small /> New local prompt
        </button>

        <div className="popover-anchor" ref={optionsRef}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-expanded={optionsOpen}
            aria-controls="catalogOptionsPopover"
            data-testid="catalog-more-btn"
            onClick={() => setOptionsOpen((v) => !v)}
          >
            <Icon name="more" small /> Options
          </button>

          <div
            id="catalogOptionsPopover"
            className="popover-panel"
            style={{ width: 250 }}
            hidden={!optionsOpen}
          >
            <div className="field">
              <label className="field-label" htmlFor="moreSortSelect">
                Sort order
              </label>
              <select
                id="moreSortSelect"
                className="select"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as SortMode)}
              >
                <option value="pinned">Pinned first</option>
                <option value="az">Title A–Z</option>
                <option value="updated">Recently updated</option>
              </select>
            </div>

            {hasDeprecatedItems ? (
              <div className="switch-row">
                <span>Show deprecated</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showDeprecated}
                  className="switch-btn"
                  aria-label="Show deprecated prompts"
                  onClick={onToggleDeprecated}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="chip-row" role="group" aria-label="Filter by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className="chip"
            aria-pressed={category === cat}
            onClick={() => onCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {paged.pageItems.length > 0 ? (
        <ul className="catalog-grid" data-testid="catalog-grid">
          {paged.pageItems.map((item) => {
            const isPinned = pinned.has(item.slug);
            const paramCount = item.params.filter(
              (p) => p.kind !== "harness" && p.name !== "TASK_BRIEF",
            ).length;
            const copied = copiedSlug === item.slug;

            return (
              <li key={item.slug} className="catalog-card" data-card-slug={item.slug}>
                <button
                  type="button"
                  className="catalog-card-body"
                  onClick={() => onOpenPrompt(item.slug)}
                >
                  <span className="catalog-card-title">{item.title}</span>
                  <span
                    className="catalog-card-summary"
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML-escaped inline code only
                    dangerouslySetInnerHTML={{ __html: formatInlineCodeHtml(item.summary) }}
                  />
                </button>
                <div className="catalog-card-foot">
                  <div className="card-meta">
                    <span className="tag">{item.category}</span>
                    {paramCount > 0 ? (
                      <span className="tabular">
                        {paramCount} param{paramCount === 1 ? "" : "s"}
                      </span>
                    ) : null}
                    {item.status === "deprecated" ? (
                      <span className="tag tag-warn">Deprecated</span>
                    ) : null}
                    {item.isLocal ? <span className="tag tag-warn">Local</span> : null}
                  </div>

                  <div className="card-actions">
                    {item.slug !== "__general__" ? (
                      <button
                        type="button"
                        className="pin-btn"
                        aria-pressed={isPinned}
                        aria-label={`${isPinned ? "Unpin" : "Pin"} ${item.title}`}
                        title={isPinned ? "Unpin" : "Pin"}
                        onClick={() => onTogglePin(item.slug)}
                      >
                        <Icon name="pin" small />
                      </button>
                    ) : null}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm card-copy-btn"
                      aria-label={`Copy ${item.title} with current defaults`}
                      onClick={() => handleQuickCopy(item)}
                    >
                      <Icon name={copied ? "check" : "copy"} small />
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty-state" data-testid="empty-state">
          <span>
            No prompts match "{search}" in {category}.
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {paged.showPager ? (
        <div className="pager" data-testid="pager">
          <span className="tabular">
            {paged.startIndex + 1}–{paged.endIndex} of {filtered.length}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={paged.currentPage <= 1}
              onClick={() => onPageChange(paged.currentPage - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={paged.currentPage >= paged.totalPages}
              onClick={() => onPageChange(paged.currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
