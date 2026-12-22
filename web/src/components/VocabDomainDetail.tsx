import { useMemo } from "react";

import type { VocabDensity, VocabDoc, VocabDomain, VocabInspectContext } from "../domain/types.ts";
import {
  filterAndSortVocabDocs,
  getAdjacentDomains,
  getRelatedVocabs,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { VocabCard, VocabCompactRow } from "./VocabCard.tsx";

interface VocabDomainDetailProps {
  readonly domain: VocabDomain;
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly domainPresetCount: number;
  readonly activeSubGroup: string;
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly search: string;
  readonly density: VocabDensity;
  readonly onBackToDomains: () => void;
  readonly onDrillDomain: (slug: string, subGroup?: string) => void;
  readonly onSubGroupChange: (subGroup: string) => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onDensityChange: (density: VocabDensity) => void;
  readonly onViewPackages: () => void;
  readonly onOpenRecommend: (domainSlug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabDomainDetail(props: VocabDomainDetailProps) {
  const {
    domain,
    domains,
    allVocabs,
    vocabBySlug,
    selectedVocabSet,
    relatedGraph,
    domainOrder,
    domainPresetCount,
    activeSubGroup,
    scope,
    onlySelected,
    search,
    density,
    onBackToDomains,
    onDrillDomain,
    onSubGroupChange,
    onScopeChange,
    onOnlySelectedChange,
    onSearchChange,
    onDensityChange,
    onViewPackages,
    onOpenRecommend,
    onToggleSelect,
    onInspect,
    onCopySingle,
  } = props;

  const domainDocs = useMemo(
    () => allVocabs.filter((doc) => doc.domainSlug === domain.slug),
    [allVocabs, domain.slug],
  );

  const selectedInDomain = useMemo(
    () => domainDocs.filter((doc) => selectedVocabSet.has(doc.slug)).length,
    [domainDocs, selectedVocabSet],
  );

  const adjacentDomains = useMemo(
    () =>
      getAdjacentDomains({
        domainSlug: domain.slug,
        domains,
        docs: allVocabs,
        graph: relatedGraph,
        limit: 4,
        vocabBySlug,
      }),
    [domain.slug, domains, allVocabs, relatedGraph, vocabBySlug],
  );

  const filtered = useMemo(
    () =>
      filterAndSortVocabDocs({
        docs: domainDocs,
        query: search,
        domainSlug: domain.slug,
        subGroup: activeSubGroup,
        scope,
        onlySelected,
        selectedIds: selectedVocabSet,
        sort: "tier",
        domainOrder,
      }),
    [
      domainDocs,
      search,
      domain.slug,
      activeSubGroup,
      scope,
      onlySelected,
      selectedVocabSet,
      domainOrder,
    ],
  );

  const inspectContext = useMemo<VocabInspectContext>(
    () => ({
      sourceLabel: activeSubGroup === "all" ? domain.title : `${domain.title} · ${activeSubGroup}`,
      slugs: filtered.map((doc) => doc.slug),
    }),
    [domain.title, activeSubGroup, filtered],
  );

  function resetDomainFilters() {
    onSubGroupChange("all");
    onScopeChange("all");
    onOnlySelectedChange(false);
    onSearchChange("");
  }

  return (
    <div className="vocab-domain-detail" data-family={domain.familySlug}>
      <nav className="vocab-breadcrumbs" aria-label="Breadcrumb">
        <button type="button" className="crumb-btn" onClick={onBackToDomains}>
          All {domains.length} Domains
        </button>
        <span className="crumb-sep" aria-hidden="true">
          /
        </span>
        {activeSubGroup === "all" ? (
          <span className="crumb-current">{domain.title}</span>
        ) : (
          <>
            <button type="button" className="crumb-btn" onClick={() => onSubGroupChange("all")}>
              {domain.title}
            </button>
            <span className="crumb-sep" aria-hidden="true">
              /
            </span>
            <span className="crumb-current">{activeSubGroup}</span>
          </>
        )}
      </nav>

      <section className="domain-banner" data-family={domain.familySlug}>
        <div className="domain-banner-info">
          <div className="vocab-badge-row">
            <span className="dom-badge tabular">
              <span className="dom-dot" />
              {domain.family} · {domain.vocabCount} slices
            </span>
            <span className="vocab-mono-meta">{domain.path}</span>
          </div>
          <h2>{domain.title}</h2>
          <p>{domain.summary}</p>
          {adjacentDomains.length > 0 ? (
            <div className="vocab-card-related domain-adjacent-row">
              <span>Adjacent domains:</span>
              {adjacentDomains.map((adj) => (
                <button
                  key={adj.slug}
                  type="button"
                  className="rel-link"
                  data-family={adj.familySlug}
                  onClick={() => onDrillDomain(adj.slug)}
                >
                  {adj.title} →
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="domain-banner-actions">
          {domainPresetCount > 0 ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={onViewPackages}>
              View {domainPresetCount} matching preset{domainPresetCount === 1 ? "" : "s"} →
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onOpenRecommend(domain.slug)}
          >
            Ask agent to pick
          </button>
        </div>
      </section>

      <section className="vocab-toolbar" data-family={domain.familySlug}>
        <div className="toolbar-row-top">
          <div className="search-wrap vocab-search-wrap">
            <label htmlFor="vocabSearch" className="sr-only">
              Filter inside {domain.title}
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
              placeholder={`Filter inside ${domain.title} (titles, terms, or related slices)…`}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <span className="search-kbd hide-mobile">/</span>
          </div>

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
          <span className="filter-label">Sub-group</span>
          <button
            type="button"
            className={`dom-pill ${activeSubGroup === "all" ? "active" : ""}`}
            data-family={domain.familySlug}
            aria-pressed={activeSubGroup === "all"}
            onClick={() => onSubGroupChange("all")}
          >
            All sub-groups <span className="cnt tabular">{domainDocs.length}</span>
          </button>
          {domain.subGroups.map((sg) => (
            <button
              key={sg.name}
              type="button"
              className={`dom-pill ${activeSubGroup === sg.name ? "active" : ""}`}
              data-family={domain.familySlug}
              aria-pressed={activeSubGroup === sg.name}
              onClick={() => onSubGroupChange(sg.name)}
            >
              {sg.name} <span className="cnt tabular">{sg.count}</span>
            </button>
          ))}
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
          {domain.scopes.map((sc) => (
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
            Selected in domain ({selectedInDomain})
          </button>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="vocab-empty-panel">
          <p>No slices match the active filters inside {domain.title}.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetDomainFilters}>
            Reset domain filters
          </button>
        </div>
      ) : (
        domain.subGroups.map((sg) => {
          const groupItems = filtered.filter((doc) => doc.subGroup === sg.name);
          if (groupItems.length === 0) return null;
          return (
            <section key={sg.name} className="tier-section" data-family={domain.familySlug}>
              <div className="tier-header">
                <div className="tier-title-wrap">
                  <h3>
                    {sg.name} ({groupItems.length})
                  </h3>
                </div>
              </div>
              {density === "cards" ? (
                <div className="vocab-cards-grid">
                  {groupItems.map((doc) => {
                    const rel = getRelatedVocabs(doc.slug, allVocabs, relatedGraph, vocabBySlug);
                    return (
                      <VocabCard
                        key={doc.slug}
                        doc={doc}
                        selected={selectedVocabSet.has(doc.slug)}
                        showDomainBadge={false}
                        relatedDocs={[...rel.sameDomain, ...rel.crossDomain]}
                        onToggleSelect={onToggleSelect}
                        onInspect={(slug) => onInspect(slug, inspectContext)}
                        onCopySingle={onCopySingle}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="vocab-compact-list">
                  {groupItems.map((doc) => (
                    <VocabCompactRow
                      key={doc.slug}
                      doc={doc}
                      selected={selectedVocabSet.has(doc.slug)}
                      onToggleSelect={onToggleSelect}
                      onInspect={(slug) => onInspect(slug, inspectContext)}
                      onCopySingle={onCopySingle}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
