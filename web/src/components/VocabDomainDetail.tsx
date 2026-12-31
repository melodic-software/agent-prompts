import { useMemo } from "react";

import type { AppRoute } from "../domain/routing.ts";
import type { VocabDensity, VocabDoc, VocabDomain, VocabInspectContext } from "../domain/types.ts";
import { filterAndSortVocabDocs, getAdjacentDomains } from "../domain/vocabulary.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SearchField } from "./SearchField.tsx";
import { VocabDensityToggle } from "./SegmentedControl.tsx";
import { VocabDocItems } from "./VocabDocItems.tsx";
import { VocabScopePills } from "./VocabScopePills.tsx";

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
  readonly rawBase?: string;
  readonly shareUrlFor?: (route: AppRoute) => string;
  readonly selectedShareSlugs?: readonly string[];
  readonly onBackToDomains: () => void;
  readonly onDrillDomain: (slug: string, subGroup?: string) => void;
  readonly onSubGroupChange: (subGroup: string) => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onDensityChange: (density: VocabDensity) => void;
  readonly onViewPresets: () => void;
  readonly onOpenRecommend: (domainSlug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onCopyText?: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
}

interface DomainBannerActionsProps {
  readonly domain: VocabDomain;
  readonly domainPresetCount: number;
  readonly rawBase?: string | undefined;
  readonly shareUrlFor?: ((route: AppRoute) => string) | undefined;
  readonly selectedShareSlugs?: readonly string[] | undefined;
  readonly onViewPresets: () => void;
  readonly onOpenRecommend: (domainSlug: string) => void;
  readonly onCopyText?:
    | ((text: string, toastMessage?: string, onCopied?: () => void) => Promise<void>)
    | undefined;
}

function DomainBannerActions({
  domain,
  domainPresetCount,
  rawBase,
  shareUrlFor,
  selectedShareSlugs,
  onViewPresets,
  onOpenRecommend,
  onCopyText,
}: DomainBannerActionsProps) {
  const { copiedKey, markCopied } = useCopiedKey();
  const linkCopied = copiedKey === "link";
  const rawCopied = copiedKey === "raw";

  function handleCopyLink() {
    if (!shareUrlFor || !onCopyText) return;
    const url = shareUrlFor({
      kind: "vocab-domains",
      domainSlug: domain.slug,
      sel: selectedShareSlugs ?? [],
    });
    void onCopyText(url, "Copied shareable link", () => markCopied("link"));
  }

  function handleCopyRaw() {
    if (!rawBase || !onCopyText) return;
    void onCopyText(`${rawBase}/${domain.path}`, "Copied raw GitHub URL", () => markCopied("raw"));
  }

  return (
    <div className="domain-banner-actions">
      {domainPresetCount > 0 ? (
        <button type="button" className="btn btn-primary btn-sm tabular" onClick={onViewPresets}>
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
      <button
        type="button"
        className={`btn btn-secondary btn-sm${linkCopied ? " btn-copied" : ""}`}
        data-testid="domain-copy-link-btn"
        aria-label={`Copy link to ${domain.title} domain`}
        title="Copy shareable page link"
        onClick={handleCopyLink}
      >
        <Icon name={linkCopied ? "check" : "link"} small /> {linkCopied ? "Copied" : "Copy link"}
      </button>
      {domain.path ? (
        <button
          type="button"
          className={`btn btn-quiet btn-sm${rawCopied ? " btn-copied" : ""}`}
          data-testid="domain-copy-raw-url-btn"
          aria-label={`Copy raw URL for ${domain.path} (for AI agents)`}
          title="Copy raw GitHub index URL for AI agents"
          onClick={handleCopyRaw}
        >
          <Icon name={rawCopied ? "check" : "code"} small /> {rawCopied ? "Copied" : "Copy raw URL"}
        </button>
      ) : null}
    </div>
  );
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
    rawBase,
    shareUrlFor,
    selectedShareSlugs,
    onBackToDomains,
    onDrillDomain,
    onSubGroupChange,
    onScopeChange,
    onOnlySelectedChange,
    onSearchChange,
    onDensityChange,
    onViewPresets,
    onOpenRecommend,
    onToggleSelect,
    onInspect,
    onCopySingle,
    onCopyText,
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
        <button type="button" className="crumb-btn tabular" onClick={onBackToDomains}>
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

        <DomainBannerActions
          domain={domain}
          domainPresetCount={domainPresetCount}
          rawBase={rawBase}
          shareUrlFor={shareUrlFor}
          selectedShareSlugs={selectedShareSlugs}
          onViewPresets={onViewPresets}
          onOpenRecommend={onOpenRecommend}
          onCopyText={onCopyText}
        />
      </section>

      <search
        className="vocab-toolbar"
        data-family={domain.familySlug}
        aria-label={`Filter slices in ${domain.title}`}
      >
        <div className="toolbar-row-top">
          <SearchField
            id="vocabSearch"
            label={`Filter inside ${domain.title}`}
            placeholder={`Filter inside ${domain.title} (titles, terms, or related slices)…`}
            value={search}
            className="vocab-search-wrap"
            onChange={onSearchChange}
          >
            <span className="search-kbd hide-mobile" aria-hidden="true">
              /
            </span>
          </SearchField>

          <VocabDensityToggle value={density} onChange={onDensityChange} />
        </div>

        {domain.subGroups.length > 1 ? (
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
        ) : null}

        <VocabScopePills
          scopes={domain.scopes}
          scope={scope}
          onlySelected={onlySelected}
          selectedLabel={`Selected in domain (${selectedInDomain})`}
          onScopeChange={onScopeChange}
          onOnlySelectedChange={onOnlySelectedChange}
        />

        <div className="vocab-mono-meta tabular" aria-live="polite">
          Showing {filtered.length} of {domainDocs.length} slice
          {domainDocs.length === 1 ? "" : "s"} in {domain.title}
        </div>
      </search>

      {filtered.length === 0 ? (
        <div className="vocab-empty-panel" aria-live="polite">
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
                  <h3 className="tabular">
                    {sg.name} ({groupItems.length})
                  </h3>
                </div>
              </div>
              <VocabDocItems
                docs={groupItems}
                density={density}
                showDomainBadge={false}
                inspectContext={inspectContext}
                allVocabs={allVocabs}
                vocabBySlug={vocabBySlug}
                selectedVocabSet={selectedVocabSet}
                relatedGraph={relatedGraph}
                onToggleSelect={onToggleSelect}
                onInspect={onInspect}
                onCopySingle={onCopySingle}
              />
            </section>
          );
        })
      )}
    </div>
  );
}
