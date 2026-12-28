import { useMemo, useRef } from "react";

import { buildPaginationWindow, paginateItems } from "../domain/filter.ts";
import type { AppRoute } from "../domain/routing.ts";
import type {
  VocabDensity,
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabSortMode,
} from "../domain/types.ts";
import type { VocabFamilyGroup } from "../domain/vocabGraph.ts";
import { filterAndSortVocabDocs, groupDomainsByFamily } from "../domain/vocabulary.ts";
import { scrollElementIntoView, useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SearchField } from "./SearchField.tsx";
import { VocabDensityToggle } from "./SegmentedControl.tsx";
import { VocabDocItems } from "./VocabDocItems.tsx";

const PAGE_SIZE = 24;

interface VocabAllListsViewProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly localCount: number;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly domainFilter: string;
  readonly familyFilter?: string | undefined;
  readonly universalOnly?: boolean | undefined;
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly search: string;
  readonly sort: VocabSortMode;
  readonly density: VocabDensity;
  readonly page: number;
  readonly shareUrlFor?: ((route: AppRoute) => string) | undefined;
  readonly selectedShareSlugs?: readonly string[] | undefined;
  readonly onDomainFilterChange: (slug: string) => void;
  readonly onFamilyFilterChange?: ((family: string) => void) | undefined;
  readonly onUniversalOnlyChange?: ((next: boolean) => void) | undefined;
  readonly onScopeChange: (scope: string) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSortChange: (sort: VocabSortMode) => void;
  readonly onDensityChange: (density: VocabDensity) => void;
  readonly onPageChange: (page: number) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onCopyText?:
    | ((text: string, toastMessage?: string, onCopied?: () => void) => Promise<void>)
    | undefined;
}

type FilterRowProps = Pick<
  VocabAllListsViewProps,
  | "onlySelected"
  | "onFamilyFilterChange"
  | "onUniversalOnlyChange"
  | "onOnlySelectedChange"
  | "onScopeChange"
> & {
  readonly familyGroups: readonly VocabFamilyGroup[];
  readonly activeFamily: string;
  readonly universalOnly: boolean;
  readonly selectedCount: number;
  readonly activeScope: string;
};

function VocabFamilyFilterRow(props: FilterRowProps) {
  const { familyGroups, activeFamily, universalOnly, onlySelected, selectedCount, activeScope } =
    props;
  return (
    <div className="family-filter-row" data-testid="vocab-family-filter-row">
      <span className="filter-label">Family</span>
      <button
        type="button"
        className={`family-pill${activeFamily === "all" ? " active" : ""}`}
        aria-pressed={activeFamily === "all"}
        data-testid="family-pill-all"
        onClick={() => props.onFamilyFilterChange?.("all")}
      >
        All families
      </button>
      {familyGroups.map((group) => {
        const active = activeFamily === group.familySlug;
        return (
          <button
            key={group.familySlug}
            type="button"
            className={`family-pill${active ? " active" : ""}`}
            data-family={group.familySlug}
            aria-pressed={active}
            data-testid={`family-pill-${group.familySlug}`}
            onClick={() => props.onFamilyFilterChange?.(active ? "all" : group.familySlug)}
          >
            <span className="family-dot" data-family={group.familySlug} aria-hidden="true" />
            {group.family}
          </button>
        );
      })}
      <span className="filter-divider" aria-hidden="true" />
      <button
        type="button"
        className={`family-pill${universalOnly ? " active" : ""}`}
        aria-pressed={universalOnly}
        data-testid="universal-only-pill"
        onClick={() => props.onUniversalOnlyChange?.(!universalOnly)}
      >
        Universal only
      </button>
      <button
        type="button"
        className={`family-pill${onlySelected ? " active" : ""}`}
        aria-pressed={onlySelected}
        data-testid="selected-only-pill"
        onClick={() => props.onOnlySelectedChange(!onlySelected)}
      >
        Selected only ({selectedCount})
      </button>
      {activeScope === "all" ? null : (
        <button
          type="button"
          className="family-pill active"
          aria-pressed={true}
          data-testid="legacy-scope-pill"
          aria-label={`Scope: ${activeScope}, clear legacy filter`}
          onClick={() => props.onScopeChange("all")}
        >
          Scope: {activeScope} ×
        </button>
      )}
    </div>
  );
}

export function VocabAllListsView(props: VocabAllListsViewProps) {
  const { domains, allVocabs, selectedVocabSet, domainFilter, onlySelected, search, sort } = props;
  const topRef = useRef<HTMLDivElement>(null);
  const { copiedKey, markCopied } = useCopiedKey();
  const linkCopied = copiedKey === "link";
  const activeFamily = props.familyFilter || "all";
  const isUniversalOnly = Boolean(props.universalOnly);
  const activeScope = props.scope && props.scope !== "all" ? props.scope : "all";

  const familyGroups = useMemo(() => groupDomainsByFamily(domains), [domains]);
  const domainFamilyBySlug = useMemo(
    () => new Map(domains.map((d) => [d.slug, d.familySlug || "software-craft"])),
    [domains],
  );

  const filtered = useMemo(
    () =>
      filterAndSortVocabDocs({
        docs: allVocabs,
        query: search,
        domainSlug: domainFilter,
        familyFilter: activeFamily,
        universalOnly: isUniversalOnly,
        domainFamilyBySlug,
        subGroup: "all",
        scope: activeScope,
        onlySelected,
        selectedIds: selectedVocabSet,
        sort,
        domainOrder: props.domainOrder,
      }),
    [
      allVocabs,
      search,
      domainFilter,
      activeFamily,
      isUniversalOnly,
      domainFamilyBySlug,
      activeScope,
      onlySelected,
      selectedVocabSet,
      sort,
      props.domainOrder,
    ],
  );

  const paged = useMemo(
    () => paginateItems(filtered, props.page, PAGE_SIZE),
    [filtered, props.page],
  );
  const pageWindow = useMemo(
    () => buildPaginationWindow(paged.currentPage, paged.totalPages),
    [paged.currentPage, paged.totalPages],
  );

  const activeContextLabel =
    domainFilter === "all"
      ? "All Lists"
      : domainFilter === "local"
        ? "Local Lists"
        : (domains.find((d) => d.slug === domainFilter)?.title ?? "All Lists");

  const inspectContext = useMemo<VocabInspectContext>(
    () => ({ sourceLabel: activeContextLabel, slugs: filtered.map((d) => d.slug) }),
    [activeContextLabel, filtered],
  );

  const changePage = (nextPage: number) => {
    props.onPageChange(nextPage);
    scrollElementIntoView(topRef.current);
  };

  const resetAllFilters = () => {
    props.onDomainFilterChange("all");
    props.onFamilyFilterChange?.("all");
    props.onUniversalOnlyChange?.(false);
    props.onScopeChange("all");
    props.onOnlySelectedChange(false);
    props.onSearchChange("");
  };

  const handleCopyListsLink = () => {
    if (!props.shareUrlFor || !props.onCopyText) return;
    const url = props.shareUrlFor({
      kind: "vocab-lists",
      q: search,
      scope: activeScope,
      domain: domainFilter,
      family: activeFamily === "all" ? "" : activeFamily,
      universal: isUniversalOnly,
      sel: props.selectedShareSlugs ?? [],
    });
    void props.onCopyText(url, "Copied shareable link", () => markCopied("link"));
  };

  return (
    <div className="vocab-all-lists" ref={topRef}>
      <search className="vocab-toolbar" aria-label="Filter vocabulary lists">
        <div className="toolbar-row-top">
          <SearchField
            id="vocabSearch"
            label="Search all vocabulary lists"
            placeholder={`Search all ${allVocabs.length} lists across ${domains.length} domains, terms, and scopes…`}
            value={search}
            className="vocab-search-wrap"
            onChange={props.onSearchChange}
          >
            <span className="search-kbd hide-mobile" aria-hidden="true">
              /
            </span>
          </SearchField>

          <label className="vocab-sort-wrap">
            <span>Context</span>
            <select
              className="select vocab-context-select tabular"
              value={domainFilter}
              onChange={(e) => props.onDomainFilterChange(e.target.value)}
            >
              <option value="all">
                All {domains.length} contexts ({allVocabs.length})
              </option>
              {familyGroups.map((group) => (
                <optgroup key={group.familySlug} label={group.family}>
                  {group.domains.map((dom) => (
                    <option key={dom.slug} value={dom.slug}>
                      {dom.title} ({dom.vocabCount})
                    </option>
                  ))}
                </optgroup>
              ))}
              {props.localCount > 0 ? (
                <option value="local">Local ({props.localCount})</option>
              ) : null}
            </select>
          </label>

          <label className="vocab-sort-wrap">
            <span>Sort</span>
            <select
              className="select"
              value={sort}
              onChange={(e) => props.onSortChange(e.target.value as VocabSortMode)}
            >
              <option value="tier">Domain order</option>
              <option value="title">Title (A–Z)</option>
              <option value="terms">Most terms</option>
              <option value="selected">Selected first</option>
            </select>
          </label>

          <VocabDensityToggle value={props.density} onChange={props.onDensityChange} />

          <button
            type="button"
            className={`btn btn-quiet btn-sm${linkCopied ? " btn-copied" : ""}`}
            data-testid="lists-copy-link-btn"
            aria-label="Copy link to filtered vocabulary lists"
            title="Copy shareable page link"
            onClick={handleCopyListsLink}
          >
            <Icon name={linkCopied ? "check" : "link"} small />{" "}
            {linkCopied ? "Copied" : "Copy link"}
          </button>
        </div>

        <VocabFamilyFilterRow
          familyGroups={familyGroups}
          activeFamily={activeFamily}
          universalOnly={isUniversalOnly}
          onlySelected={onlySelected}
          selectedCount={selectedVocabSet.size}
          activeScope={activeScope}
          onFamilyFilterChange={props.onFamilyFilterChange}
          onUniversalOnlyChange={props.onUniversalOnlyChange}
          onOnlySelectedChange={props.onOnlySelectedChange}
          onScopeChange={props.onScopeChange}
        />

        <div className="vocab-mono-meta tabular" aria-live="polite">
          {filtered.length === 0
            ? "0 matching vocabulary lists"
            : `Showing ${paged.startIndex + 1}–${paged.endIndex} of ${filtered.length} matching slices`}
        </div>
      </search>

      {paged.pageItems.length === 0 ? (
        <div className="vocab-empty-panel" aria-live="polite">
          <p>No vocabulary lists match the current filters.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetAllFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <VocabDocItems
          docs={paged.pageItems}
          density={props.density}
          sectionLabel="Vocabulary lists"
          showDomainBadge
          inspectContext={inspectContext}
          allVocabs={allVocabs}
          vocabBySlug={props.vocabBySlug}
          selectedVocabSet={selectedVocabSet}
          relatedGraph={props.relatedGraph}
          onToggleSelect={props.onToggleSelect}
          onInspect={props.onInspect}
          onCopySingle={props.onCopySingle}
        />
      )}

      {paged.showPager ? (
        <nav className="vocab-pager" aria-label="Vocabulary pagination">
          <span className="vocab-mono-meta tabular">
            Showing {paged.startIndex + 1}–{paged.endIndex} of {filtered.length} matching slices (
            {PAGE_SIZE}/page)
          </span>
          <div className="pager-btns">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={paged.currentPage <= 1}
              onClick={() => changePage(paged.currentPage - 1)}
            >
              ← Previous
            </button>
            {pageWindow.map((entry, idx) =>
              entry === "ellipsis" ? (
                <span key={`ellipsis-${idx < 3 ? "start" : "end"}`} className="pager-ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  className={`btn btn-sm tabular ${entry === paged.currentPage ? "btn-primary" : "btn-secondary"}`}
                  aria-current={entry === paged.currentPage ? "page" : undefined}
                  onClick={() => changePage(entry)}
                >
                  {entry}
                </button>
              ),
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={paged.currentPage >= paged.totalPages}
              onClick={() => changePage(paged.currentPage + 1)}
            >
              Next →
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
