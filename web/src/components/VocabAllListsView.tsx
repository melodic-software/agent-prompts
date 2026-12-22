import { useEffect, useMemo } from "react";

import { buildPaginationWindow, paginateItems } from "../domain/filter.ts";
import type {
  VocabDensity,
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabSortMode,
} from "../domain/types.ts";
import {
  CANONICAL_VOCAB_SCOPES,
  filterAndSortVocabDocs,
  getRelatedVocabs,
  groupDomainsByFamily,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { VocabCard, VocabCompactRow } from "./VocabCard.tsx";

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
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

function orderScopes(rawScopes: readonly string[]): readonly string[] {
  const present = new Set(rawScopes);
  const ordered = CANONICAL_VOCAB_SCOPES.filter((sc) => present.has(sc));
  const canonicalSet = new Set(CANONICAL_VOCAB_SCOPES);
  for (const sc of rawScopes) {
    if (!canonicalSet.has(sc)) ordered.push(sc);
  }
  return ordered;
}

export function VocabAllListsView(props: VocabAllListsViewProps) {
  const {
    domains,
    allVocabs,
    localCount,
    vocabBySlug,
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

  const familyGroups = useMemo(() => groupDomainsByFamily(domains), [domains]);

  const domainPool = useMemo(() => {
    if (domainFilter === "all") return allVocabs;
    if (domainFilter === "local") return allVocabs.filter((d) => d.isLocal);
    return allVocabs.filter((d) => d.domainSlug === domainFilter);
  }, [allVocabs, domainFilter]);

  const availableScopes = useMemo(
    () => orderScopes(Array.from(new Set(domainPool.flatMap((doc) => doc.scope)))),
    [domainPool],
  );

  const effectiveScope = scope === "all" || availableScopes.includes(scope) ? scope : "all";

  useEffect(() => {
    if (scope !== "all" && !availableScopes.includes(scope)) {
      onScopeChange("all");
    }
  }, [scope, availableScopes, onScopeChange]);

  const filtered = useMemo(
    () =>
      filterAndSortVocabDocs({
        docs: allVocabs,
        query: search,
        domainSlug: domainFilter,
        subGroup: "all",
        scope: effectiveScope,
        onlySelected,
        selectedIds: selectedVocabSet,
        sort,
        domainOrder,
      }),
    [
      allVocabs,
      search,
      domainFilter,
      effectiveScope,
      onlySelected,
      selectedVocabSet,
      sort,
      domainOrder,
    ],
  );

  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page]);
  const pageWindow = useMemo(
    () => buildPaginationWindow(paged.currentPage, paged.totalPages),
    [paged.currentPage, paged.totalPages],
  );

  const activeContextLabel = useMemo(() => {
    if (domainFilter === "all") return "All Lists";
    if (domainFilter === "local") return "Local Lists";
    return domains.find((d) => d.slug === domainFilter)?.title ?? "All Lists";
  }, [domainFilter, domains]);

  const inspectContext = useMemo<VocabInspectContext>(
    () => ({
      sourceLabel: activeContextLabel,
      slugs: filtered.map((d) => d.slug),
    }),
    [activeContextLabel, filtered],
  );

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
              placeholder={`Search all ${allVocabs.length} lists across ${domains.length} domains, terms, and scopes…`}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <span className="search-kbd hide-mobile">/</span>
          </div>

          <label className="vocab-sort-wrap">
            <span>Context</span>
            <select
              className="select vocab-context-select"
              aria-label="Filter by Bounded Context"
              value={domainFilter}
              onChange={(e) => onDomainFilterChange(e.target.value)}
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
              {localCount > 0 ? <option value="local">Local ({localCount})</option> : null}
            </select>
          </label>

          <label className="vocab-sort-wrap">
            <span>Sort</span>
            <select
              className="select"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as VocabSortMode)}
            >
              <option value="tier">Domain order</option>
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
          <span className="filter-label">Scope</span>
          <button
            type="button"
            className={`scope-pill ${effectiveScope === "all" ? "active" : ""}`}
            aria-pressed={effectiveScope === "all"}
            onClick={() => onScopeChange("all")}
          >
            All scopes
          </button>
          {availableScopes.map((sc) => (
            <button
              key={sc}
              type="button"
              className={`scope-pill ${effectiveScope === sc ? "active" : ""}`}
              aria-pressed={effectiveScope === sc}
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
            const rel = getRelatedVocabs(doc.slug, allVocabs, relatedGraph, vocabBySlug);
            return (
              <VocabCard
                key={doc.slug}
                doc={doc}
                selected={selectedVocabSet.has(doc.slug)}
                showDomainBadge
                relatedDocs={[...rel.sameDomain, ...rel.crossDomain]}
                onToggleSelect={onToggleSelect}
                onInspect={(slug) => onInspect(slug, inspectContext)}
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
              onInspect={(slug) => onInspect(slug, inspectContext)}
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
            {pageWindow.map((entry, idx) =>
              entry === "ellipsis" ? (
                <span key={`ellipsis-${idx < 3 ? "start" : "end"}`} className="pager-ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  className={`btn btn-sm ${entry === paged.currentPage ? "btn-primary" : "btn-secondary"}`}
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
