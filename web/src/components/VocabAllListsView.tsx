import { useMemo } from "react";

import { paginateItems } from "../domain/filter.ts";
import type { VocabDensity, VocabDoc, VocabDomain, VocabSortMode } from "../domain/types.ts";
import { filterAndSortVocabDocs, getRelatedVocabs } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { VocabCard, VocabCompactRow } from "./VocabCard.tsx";

const PAGE_SIZE = 24;

interface VocabAllListsViewProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly localCount: number;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly domainFilter: string;
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly search: string;
  readonly sort: VocabSortMode;
  readonly density: VocabDensity;
  readonly page: number;
  readonly onDomainFilterChange: (slug: string) => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSortChange: (sort: VocabSortMode) => void;
  readonly onDensityChange: (density: VocabDensity) => void;
  readonly onPageChange: (page: number) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabAllListsView(props: VocabAllListsViewProps) {
  const {
    domains,
    allVocabs,
    localCount,
    selectedVocabSet,
    relatedGraph,
    domainOrder,
    domainFilter,
    scope,
    onlySelected,
    search,
    sort,
    density,
    page,
    onDomainFilterChange,
    onScopeChange,
    onOnlySelectedChange,
    onSearchChange,
    onSortChange,
    onDensityChange,
    onPageChange,
    onToggleSelect,
    onInspect,
    onCopySingle,
  } = props;

  const domainPool = useMemo(() => {
    if (domainFilter === "all") return allVocabs;
    if (domainFilter === "local") return allVocabs.filter((d) => d.isLocal);
    return allVocabs.filter((d) => d.domainSlug === domainFilter);
  }, [allVocabs, domainFilter]);

  const availableScopes = useMemo(
    () => Array.from(new Set(domainPool.flatMap((doc) => doc.scope))),
    [domainPool],
  );

  const filtered = useMemo(
    () =>
      filterAndSortVocabDocs({
        docs: allVocabs,
        query: search,
        domainSlug: domainFilter,
        subGroup: "all",
        scope,
        onlySelected,
        selectedIds: selectedVocabSet,
        sort,
        domainOrder,
      }),
    [allVocabs, search, domainFilter, scope, onlySelected, selectedVocabSet, sort, domainOrder],
  );

  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page]);

  function changePage(nextPage: number) {
    onPageChange(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetAllFilters() {
    onDomainFilterChange("all");
    onScopeChange("all");
    onOnlySelectedChange(false);
    onSearchChange("");
  }

  return (
    <div className="vocab-all-lists">
      <section className="vocab-toolbar">
        <div className="toolbar-row-top">
          <div className="search-wrap vocab-search-wrap">
            <label htmlFor="vocabSearch" className="sr-only">
              Search all vocabulary lists
            </label>
            <span className="search-icon">
              <Icon name="search" small />
            </span>
            <input
              id="vocabSearch"
              type="search"
              autoComplete="off"
              spellCheck={false}
              className="input"
              placeholder={`Search all ${allVocabs.length} lists across domains, terms, and scopes…`}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <span className="search-kbd hide-mobile">/</span>
          </div>

          <label className="vocab-sort-wrap">
            <span>Sort</span>
            <select
              className="select"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as VocabSortMode)}
            >
              <option value="tier">Domain &amp; Macro → Micro</option>
              <option value="title">Title (A–Z)</option>
              <option value="terms">Most terms</option>
              <option value="selected">Selected first</option>
            </select>
          </label>

          <fieldset className="segmented" aria-label="List density">
            <button
              type="button"
              aria-pressed={density === "cards"}
              onClick={() => onDensityChange("cards")}
            >
              Cards
            </button>
            <button
              type="button"
              aria-pressed={density === "compact"}
              onClick={() => onDensityChange("compact")}
            >
              Compact
            </button>
          </fieldset>
        </div>

        <div className="pill-wrap">
          <span className="filter-label">Domain</span>
          <button
            type="button"
            className={`dom-pill ${domainFilter === "all" ? "active" : ""}`}
            aria-pressed={domainFilter === "all"}
            onClick={() => onDomainFilterChange("all")}
          >
            <span className="dom-dot" />
            All <span className="cnt tabular">{allVocabs.length}</span>
          </button>
          {domains.map((dom) => (
            <button
              key={dom.slug}
              type="button"
              className={`dom-pill ${domainFilter === dom.slug ? "active" : ""}`}
              data-domain={dom.slug}
              aria-pressed={domainFilter === dom.slug}
              onClick={() => onDomainFilterChange(dom.slug)}
            >
              <span className="dom-dot" />
              {dom.title} <span className="cnt tabular">{dom.vocabCount}</span>
            </button>
          ))}
          {localCount > 0 ? (
            <button
              type="button"
              className={`dom-pill ${domainFilter === "local" ? "active" : ""}`}
              data-domain="local"
              aria-pressed={domainFilter === "local"}
              onClick={() => onDomainFilterChange("local")}
            >
              <span className="dom-dot" />
              Local <span className="cnt tabular">{localCount}</span>
            </button>
          ) : null}
        </div>

        <div className="pill-wrap">
          <span className="filter-label">Scope</span>
          <button
            type="button"
            className={`scope-pill ${scope === "all" ? "active" : ""}`}
            aria-pressed={scope === "all"}
            onClick={() => onScopeChange("all")}
          >
            All scopes
          </button>
          {availableScopes.map((sc) => (
            <button
              key={sc}
              type="button"
              className={`scope-pill ${scope === sc ? "active" : ""}`}
              aria-pressed={scope === sc}
              onClick={() => onScopeChange(sc)}
            >
              {sc}
            </button>
          ))}
          <span className="filter-divider" aria-hidden="true" />
          <button
            type="button"
            className={`scope-pill ${onlySelected ? "active" : ""}`}
            aria-pressed={onlySelected}
            onClick={() => onOnlySelectedChange(!onlySelected)}
          >
            Selected only ({selectedVocabSet.size})
          </button>
        </div>
      </section>

      {paged.pageItems.length === 0 ? (
        <div className="vocab-empty-panel">
          <p>No vocabulary lists match the current filters.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetAllFilters}>
            Reset filters
          </button>
        </div>
      ) : density === "cards" ? (
        <section className="vocab-cards-grid" aria-label="Vocabulary lists">
          {paged.pageItems.map((doc) => {
            const rel = getRelatedVocabs(doc.slug, allVocabs, relatedGraph);
            return (
              <VocabCard
                key={doc.slug}
                doc={doc}
                selected={selectedVocabSet.has(doc.slug)}
                showDomainBadge
                relatedDocs={[...rel.sameDomain, ...rel.crossDomain]}
                onToggleSelect={onToggleSelect}
                onInspect={onInspect}
                onCopySingle={onCopySingle}
              />
            );
          })}
        </section>
      ) : (
        <section className="vocab-compact-list" aria-label="Vocabulary lists">
          {paged.pageItems.map((doc) => (
            <VocabCompactRow
              key={doc.slug}
              doc={doc}
              selected={selectedVocabSet.has(doc.slug)}
              onToggleSelect={onToggleSelect}
              onInspect={onInspect}
              onCopySingle={onCopySingle}
            />
          ))}
        </section>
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
            {Array.from({ length: paged.totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`btn btn-sm ${pageNum === paged.currentPage ? "btn-primary" : "btn-secondary"}`}
                aria-current={pageNum === paged.currentPage ? "page" : undefined}
                onClick={() => changePage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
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
