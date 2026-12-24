import { useMemo } from "react";

import { filterAndSortPrompts, getCategories, paginateItems } from "../domain/filter.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import type { Profile, PromptItem, SortMode } from "../domain/types.ts";
import { useCopiedKey, usePopover } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { InlineCodeText } from "./MarkdownContent.tsx";
import { SearchField } from "./SearchField.tsx";
import { SwitchRow } from "./Switch.tsx";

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
  readonly onQuickCopy: (item: PromptItem, onCopied: () => void) => void;
  readonly onNewLocalPrompt: () => void;
  readonly onClearFilters: () => void;
}

interface CatalogCardProps {
  readonly item: PromptItem;
  readonly isPinned: boolean;
  readonly copied: boolean;
  readonly onOpenPrompt: (slug: string) => void;
  readonly onTogglePin: (slug: string) => void;
  readonly onQuickCopy: (item: PromptItem) => void;
}

function countVisibleParams(item: PromptItem): number {
  return item.params.filter(
    (p) => p.kind !== "harness" && p.name !== "TASK_BRIEF" && p.name !== "EMPTY_TASK_MODE",
  ).length;
}

function CatalogCard(props: CatalogCardProps) {
  const { item, isPinned, copied, onOpenPrompt, onTogglePin, onQuickCopy } = props;
  const paramCount = countVisibleParams(item);
  const pinAction = isPinned ? "Unpin" : "Pin";

  return (
    <li className="catalog-card" data-card-slug={item.slug}>
      <button type="button" className="catalog-card-body" onClick={() => onOpenPrompt(item.slug)}>
        <span className="catalog-card-title">{item.title}</span>
        <span className="catalog-card-summary">
          <InlineCodeText text={item.summary} />
        </span>
      </button>
      <div className="catalog-card-foot">
        <div className="card-meta">
          <span className="tag">{item.category}</span>
          {paramCount > 0 ? (
            <span className="tabular">
              {paramCount} param{paramCount === 1 ? "" : "s"}
            </span>
          ) : null}
          {item.status === "deprecated" ? <span className="tag tag-warn">Deprecated</span> : null}
          {item.isLocal ? <span className="tag tag-warn">Local</span> : null}
        </div>

        <div className="card-actions">
          {item.slug === GENERAL_SLUG ? null : (
            <button
              type="button"
              className="pin-btn"
              aria-pressed={isPinned}
              aria-label={`${pinAction} ${item.title}`}
              title={pinAction}
              onClick={() => onTogglePin(item.slug)}
            >
              <Icon name={isPinned ? "pinFilled" : "pin"} small />
            </button>
          )}

          <button
            type="button"
            className={`btn btn-secondary btn-sm card-copy-btn ${copied ? "btn-copied" : ""}`.trim()}
            aria-label={`Copy ${item.title} with current defaults`}
            onClick={() => onQuickCopy(item)}
          >
            <Icon name={copied ? "check" : "copy"} small />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </li>
  );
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

  const options = usePopover();
  const { copiedKey, markCopied } = useCopiedKey();

  const filtered = useMemo(
    () =>
      filterAndSortPrompts({
        prompts,
        search,
        category,
        sort,
        showDeprecated,
        pinned,
      }),
    [prompts, search, category, sort, showDeprecated, pinned],
  );
  const categories = useMemo(() => getCategories(prompts, pinned), [prompts, pinned]);
  const hasDeprecatedItems = useMemo(
    () => prompts.some((p) => p.status === "deprecated"),
    [prompts],
  );
  const paged = useMemo(() => paginateItems(filtered, page, pageSize), [filtered, page, pageSize]);
  const trimmedSearch = search.trim();
  const emptyMessage = trimmedSearch
    ? `No prompts match "${trimmedSearch}" in ${category}.`
    : `No prompts in ${category}.`;

  return (
    <div className="catalog-shell">
      <div className="catalog-hero">
        <div>
          <h1 className="page-h1">Prompt library</h1>
          <p className="page-sub">
            Open any prompt to customize, or hit <strong>Copy</strong> to copy immediately with your{" "}
            <strong>{activeProfile.name}</strong> defaults.
          </p>
        </div>
        <span className="field-hint tabular" aria-live="polite">
          {filtered.length} prompt{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      <search className="catalog-toolbar" aria-label="Search prompts">
        <SearchField
          id="catalogSearch"
          label="Search prompts"
          placeholder="Search title, category, or parameter…"
          value={search}
          className="catalog-search-box"
          testId="search-input"
          onChange={onSearchChange}
        >
          <span className="search-kbd" aria-hidden="true">
            /
          </span>
        </SearchField>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onNewLocalPrompt}>
          <Icon name="plus" small /> New local prompt
        </button>

        <div className="popover-anchor" ref={options.anchorRef}>
          <button
            ref={options.triggerRef}
            type="button"
            className="btn btn-secondary btn-sm"
            aria-expanded={options.open}
            aria-controls="catalogOptionsPopover"
            data-testid="catalog-more-btn"
            onClick={() => options.setOpen((v) => !v)}
          >
            <Icon name="more" small /> Options
          </button>

          <div
            id="catalogOptionsPopover"
            className="popover-panel"
            style={{ width: 250 }}
            hidden={!options.open}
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
              <SwitchRow
                title="Show deprecated"
                checked={showDeprecated}
                onToggle={onToggleDeprecated}
              />
            ) : null}
          </div>
        </div>
      </search>

      <fieldset className="chip-row" aria-label="Filter by category">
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
      </fieldset>

      {paged.pageItems.length > 0 ? (
        <ul className="catalog-grid" data-testid="catalog-grid">
          {paged.pageItems.map((item) => (
            <CatalogCard
              key={item.slug}
              item={item}
              isPinned={pinned.has(item.slug)}
              copied={copiedKey === item.slug}
              onOpenPrompt={onOpenPrompt}
              onTogglePin={onTogglePin}
              onQuickCopy={(prompt) => onQuickCopy(prompt, () => markCopied(prompt.slug))}
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state" role="status" aria-live="polite" data-testid="empty-state">
          <span>{emptyMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {paged.showPager ? (
        <nav className="pager" aria-label="Catalog pagination" data-testid="pager">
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
        </nav>
      ) : null}
    </div>
  );
}
