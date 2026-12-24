import { useEffect, useMemo, useRef } from "react";

import { buildPaginationWindow, paginateItems } from "../domain/filter.ts";
import type { AppRoute } from "../domain/routing.ts";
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
  groupDomainsByFamily,
} from "../domain/vocabulary.ts";
import { scrollElementIntoView, useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SearchField } from "./SearchField.tsx";
import { VocabDensityToggle } from "./SegmentedControl.tsx";
import { VocabDocItems } from "./VocabDocItems.tsx";
import { VocabScopePills } from "./VocabScopePills.tsx";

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
  readonly shareUrlFor?: (route: AppRoute) => string;
  readonly selectedShareSlugs?: readonly string[];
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
  readonly onCopyText?: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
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
    shareUrlFor,
    selectedShareSlugs,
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
    onCopyText,
  } = props;

  const topRef = useRef<HTMLDivElement>(null);
  const { copiedKey, markCopied } = useCopiedKey();
  const linkCopied = copiedKey === "link";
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
    if (effectiveScope !== scope) {
      onScopeChange("all");
    }
  }, [scope, effectiveScope, onScopeChange]);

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
    scrollElementIntoView(topRef.current);
  }

  function resetAllFilters() {
    onDomainFilterChange("all");
    onScopeChange("all");
    onOnlySelectedChange(false);
    onSearchChange("");
  }

  function handleCopyListsLink() {
    if (!shareUrlFor || !onCopyText) return;
    const url = shareUrlFor({
      kind: "vocab-lists",
      q: search,
      scope: effectiveScope,
      domain: domainFilter,
      sel: selectedShareSlugs ?? [],
    });
    void onCopyText(url, "Copied shareable link", () => markCopied("link"));
  }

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
            onChange={onSearchChange}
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

          <VocabDensityToggle value={density} onChange={onDensityChange} />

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

        <VocabScopePills
          scopes={availableScopes}
          scope={effectiveScope}
          onlySelected={onlySelected}
          selectedLabel={`Selected only (${selectedVocabSet.size})`}
          onScopeChange={onScopeChange}
          onOnlySelectedChange={onOnlySelectedChange}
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
          density={density}
          sectionLabel="Vocabulary lists"
          showDomainBadge
          inspectContext={inspectContext}
          allVocabs={allVocabs}
          vocabBySlug={vocabBySlug}
          selectedVocabSet={selectedVocabSet}
          relatedGraph={relatedGraph}
          onToggleSelect={onToggleSelect}
          onInspect={onInspect}
          onCopySingle={onCopySingle}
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
