import { useMemo } from "react";

import type { VocabDoc, VocabDomain } from "../domain/types.ts";
import {
  filterAndSortVocabDocs,
  getAdjacentDomains,
  getRelatedVocabs,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { VocabCard } from "./VocabCard.tsx";

interface VocabDomainsLandingProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly localVocabs: readonly VocabDoc[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly onDrillDomain: (domainSlug: string) => void;
  readonly onSwitchToAll: () => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabDomainsLanding(props: VocabDomainsLandingProps) {
  const {
    domains,
    allVocabs,
    localVocabs,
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
        }),
      );
    }
    return map;
  }, [domains, allVocabs, relatedGraph]);

  const selectedCountByDomain = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of allVocabs) {
      if (selectedVocabSet.has(doc.slug)) {
        counts.set(doc.domainSlug, (counts.get(doc.domainSlug) ?? 0) + 1);
      }
    }
    return counts;
  }, [allVocabs, selectedVocabSet]);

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
            placeholder="Jump straight to any concept across all 9 domains (e.g. coyote time, horror, autotiling, hexagonal)…"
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
            <span>
              Domain and Macro → Micro sub-group badges keep broad pillars distinct from subgenres.
            </span>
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
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="vocab-section-kicker">
            <h2>Choose a domain to drill in (Macro → Micro)</h2>
            <span>
              Open a domain to see universal foundations first, then mix and match specialized
              slices.
            </span>
          </div>

          <section className="domain-cards-grid" aria-label="Vocabulary domains">
            {domains.map((domain) => {
              const selCount = selectedCountByDomain.get(domain.slug) ?? 0;
              const adjacent = adjacentByDomain.get(domain.slug) ?? [];
              return (
                <button
                  key={domain.slug}
                  type="button"
                  className="domain-card"
                  data-domain={domain.slug}
                  data-testid={`domain-card-${domain.slug}`}
                  onClick={() => onDrillDomain(domain.slug)}
                >
                  <div className="domain-card-head">
                    <span className="domain-card-title">
                      <span className="dom-dot dom-dot-lg" />
                      {domain.title}
                    </span>
                    <span className="dom-badge tabular">
                      {domain.vocabCount} lists{selCount > 0 ? ` · ${selCount} selected` : ""}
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
                        : `${domain.scopes.slice(0, 3).join(" · ")}`}
                    </span>
                    <span className="drill-cta">Open domain →</span>
                  </div>
                </button>
              );
            })}
          </section>

          {localVocabs.length > 0 ? (
            <section className="vocab-local-section" aria-label="Local vocabularies">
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
                    onInspect={onInspect}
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
