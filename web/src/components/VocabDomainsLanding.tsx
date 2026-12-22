import { useMemo } from "react";

import type { VocabDoc, VocabDomain, VocabInspectContext } from "../domain/types.ts";
import {
  filterAndSortVocabDocs,
  getAdjacentDomains,
  getRelatedVocabs,
  groupDomainsByFamily,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { VocabCard } from "./VocabCard.tsx";

interface VocabDomainsLandingProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly localVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly onDrillDomain: (domainSlug: string) => void;
  readonly onSwitchToAll: () => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabDomainsLanding(props: VocabDomainsLandingProps) {
  const {
    domains,
    allVocabs,
    localVocabs,
    vocabBySlug,
    selectedVocabSet,
    relatedGraph,
    domainOrder,
    search,
    onSearchChange,
    onDrillDomain,
    onSwitchToAll,
    onToggleSelect,
    onInspect,
    onCopySingle,
  } = props;

  const trimmedQuery = search.trim();
  const familyGroups = useMemo(() => groupDomainsByFamily(domains), [domains]);

  const instantMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return filterAndSortVocabDocs({
      docs: allVocabs,
      query: trimmedQuery,
      domainSlug: "all",
      subGroup: "all",
      scope: "all",
      onlySelected: false,
      selectedIds: selectedVocabSet,
      sort: "tier",
      domainOrder,
    });
  }, [allVocabs, trimmedQuery, selectedVocabSet, domainOrder]);

  const adjacentByDomain = useMemo(() => {
    const map = new Map<string, readonly VocabDomain[]>();
    for (const domain of domains) {
      map.set(
        domain.slug,
        getAdjacentDomains({
          domainSlug: domain.slug,
          domains,
          docs: allVocabs,
          graph: relatedGraph,
          limit: 3,
          vocabBySlug,
        }),
      );
    }
    return map;
  }, [domains, allVocabs, relatedGraph, vocabBySlug]);

  const selectedCountByDomain = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of allVocabs) {
      if (selectedVocabSet.has(doc.slug)) {
        counts.set(doc.domainSlug, (counts.get(doc.domainSlug) ?? 0) + 1);
      }
    }
    return counts;
  }, [allVocabs, selectedVocabSet]);

  const searchInspectContext = useMemo<VocabInspectContext>(
    () => ({
      sourceLabel: `Search “${trimmedQuery}”`,
      slugs: instantMatches.map((d) => d.slug),
    }),
    [trimmedQuery, instantMatches],
  );

  const localInspectContext = useMemo<VocabInspectContext>(
    () => ({
      sourceLabel: "Local vocabularies",
      slugs: localVocabs.map((d) => d.slug),
    }),
    [localVocabs],
  );

  return (
    <div className="vocab-landing">
      <div className="vocab-search-bar">
        <div className="search-wrap vocab-search-wrap">
          <label htmlFor="vocabSearch" className="sr-only">
            Search all vocabulary slices across domains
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
            placeholder={`Jump straight to any concept across all ${domains.length} domains (e.g. coyote time, horror, autotiling, hexagonal)…`}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <span className="search-kbd hide-mobile">/</span>
        </div>
        {trimmedQuery ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onSearchChange("")}
          >
            Clear search
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={onSwitchToAll}>
            Browse all {allVocabs.length} flat →
          </button>
        )}
      </div>

      {trimmedQuery ? (
        <section aria-label="Cross-domain search results">
          <div className="vocab-section-kicker">
            <h2>
              Cross-domain matches for “{trimmedQuery}” ({instantMatches.length})
            </h2>
            <span>Showing matching atomic slices across all {domains.length} domains.</span>
          </div>
          {instantMatches.length === 0 ? (
            <div className="vocab-empty-panel">
              <p>No vocabulary slices match “{trimmedQuery}”.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSearchChange("")}
              >
                Back to domains
              </button>
            </div>
          ) : (
            <div className="vocab-cards-grid">
              {instantMatches.map((doc) => {
                const rel = getRelatedVocabs(doc.slug, allVocabs, relatedGraph, vocabBySlug);
                return (
                  <VocabCard
                    key={doc.slug}
                    doc={doc}
                    selected={selectedVocabSet.has(doc.slug)}
                    showDomainBadge
                    relatedDocs={[...rel.sameDomain, ...rel.crossDomain]}
                    onToggleSelect={onToggleSelect}
                    onInspect={(slug) => onInspect(slug, searchInspectContext)}
                    onCopySingle={onCopySingle}
                  />
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="vocab-section-kicker">
            <h2>
              Explore {domains.length} domains across {familyGroups.length} macro families
            </h2>
            <span>
              Open any Bounded Context to browse peer sub-groups, substrate scopes, and adjacent
              domains.
            </span>
          </div>

          {familyGroups.map((group) => (
            <section
              key={group.familySlug}
              className="vocab-family-section"
              data-family={group.familySlug}
              aria-label={`${group.family} domains`}
            >
              <div className="vocab-family-head">
                <div className="vocab-family-title-group">
                  <span className="vocab-family-swatch" aria-hidden="true" />
                  <h2>{group.family}</h2>
                  <span className="dom-badge tabular">
                    {group.domains.length} {group.domains.length === 1 ? "domain" : "domains"} ·{" "}
                    {group.totalSlices} slices
                  </span>
                </div>
                {group.description ? (
                  <span className="vocab-family-desc">{group.description}</span>
                ) : null}
              </div>

              <div className="domain-cards-grid">
                {group.domains.map((domain) => {
                  const selCount = selectedCountByDomain.get(domain.slug) ?? 0;
                  const adjacent = adjacentByDomain.get(domain.slug) ?? [];
                  return (
                    <button
                      key={domain.slug}
                      type="button"
                      className="domain-card"
                      data-family={domain.familySlug}
                      data-testid={`domain-card-${domain.slug}`}
                      onClick={() => onDrillDomain(domain.slug)}
                    >
                      <div className="domain-card-head">
                        <span className="domain-card-title">
                          <span className="dom-dot dom-dot-lg" />
                          {domain.title}
                        </span>
                        <span className="dom-badge tabular">
                          {domain.vocabCount} {domain.vocabCount === 1 ? "list" : "lists"}
                          {selCount > 0 ? ` · ${selCount} selected` : ""}
                        </span>
                      </div>
                      <p className="domain-card-desc">{domain.summary}</p>
                      <div className="tier-breakdown">
                        {domain.subGroups.map((sg) => (
                          <span key={sg.name} className="tier-chip">
                            {sg.name} <strong className="tabular">{sg.count}</strong>
                          </span>
                        ))}
                      </div>
                      <div className="domain-card-foot">
                        <span className="domain-related-inline">
                          {adjacent.length > 0
                            ? `Pairs with: ${adjacent.map((d) => d.title).join(", ")}`
                            : domain.scopes.slice(0, 3).join(" · ")}
                        </span>
                        <span className="drill-cta">Open domain →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {localVocabs.length > 0 ? (
            <section
              className="vocab-local-section"
              data-family="local"
              aria-label="Local vocabularies"
            >
              <div className="vocab-section-kicker">
                <h2>Browser-local vocabularies ({localVocabs.length})</h2>
                <span>Stored only in your browser and included in JSON backups.</span>
              </div>
              <div className="vocab-cards-grid">
                {localVocabs.map((doc) => (
                  <VocabCard
                    key={doc.slug}
                    doc={doc}
                    selected={selectedVocabSet.has(doc.slug)}
                    showDomainBadge
                    relatedDocs={[]}
                    onToggleSelect={onToggleSelect}
                    onInspect={(slug) => onInspect(slug, localInspectContext)}
                    onCopySingle={onCopySingle}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
