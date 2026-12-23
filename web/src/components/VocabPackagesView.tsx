import { useMemo } from "react";

import type {
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabPreset,
  VocabPresetType,
} from "../domain/types.ts";
import {
  estimateVocabTokens,
  getVocabFamilyKey,
  groupDomainsByFamily,
  presetMatchesDomain,
  resolveVocabDocs,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { SearchField } from "./SearchField.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

interface VocabPackagesViewProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly allPresets: readonly VocabPreset[];
  readonly domainFilter: string;
  readonly presetSearch: string;
  readonly presetType: VocabPresetType;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onDomainFilterChange: (domainSlug: string) => void;
  readonly onPresetSearchChange: (value: string) => void;
  readonly onPresetTypeChange: (type: VocabPresetType) => void;
  readonly onSelectPackage: (slugs: readonly string[], name: string) => void;
  readonly onAddPackage: (slugs: readonly string[], name: string) => void;
  readonly onAttachPackage: (slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
}

interface VocabPackageCardProps {
  readonly preset: VocabPreset;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onSelectPackage: (slugs: readonly string[], name: string) => void;
  readonly onAddPackage: (slugs: readonly string[], name: string) => void;
  readonly onAttachPackage: (slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
}

const PRESET_TYPES: readonly (readonly [VocabPresetType, string])[] = [
  ["all", "All"],
  ["saved", "Saved"],
  ["cross", "Cross-Context"],
  ["domain", "Context-Local"],
];

const PRESET_GROUPS: readonly (readonly [VocabPresetType, string])[] = [
  ["saved", "Saved Presets"],
  ["cross", "Cross-Context Presets"],
  ["domain", "Context-Local Presets"],
];

function formatPackageStatus(matchedCount: number, total: number, isFull: boolean): string | null {
  if (matchedCount <= 0) return null;
  return isFull ? "Active ✓" : `${matchedCount}/${total} selected`;
}

function matchesPresetSearch(
  preset: VocabPreset,
  terms: readonly string[],
  vocabBySlug: ReadonlyMap<string, VocabDoc>,
): boolean {
  if (terms.length === 0) return true;
  const sliceText = preset.slugs
    .map((slug) => {
      const doc = vocabBySlug.get(slug);
      return doc ? `${doc.title} ${doc.slug} ${doc.domain}` : slug;
    })
    .join(" ");
  const hay = `${preset.name} ${preset.summary} ${sliceText}`.toLowerCase();
  return terms.every((term) => hay.includes(term));
}

function matchesPresetType(preset: VocabPreset, presetType: VocabPresetType): boolean {
  if (presetType === "all") return true;
  if (presetType === "saved") return Boolean(preset.isCustom);
  if (presetType === "cross") return !preset.isCustom && preset.domainSlug === null;
  return !preset.isCustom && preset.domainSlug !== null;
}

function VocabPackageCard(props: VocabPackageCardProps) {
  const {
    preset,
    allVocabs,
    vocabBySlug,
    domainBySlug,
    selectedVocabSet,
    onSelectPackage,
    onAddPackage,
    onAttachPackage,
    onDeleteCustomPreset,
    onInspect,
  } = props;

  const resolvedDocs = useMemo(
    () => resolveVocabDocs(allVocabs, preset.slugs),
    [allVocabs, preset.slugs],
  );
  const matchedCount = preset.slugs.filter((sl) => selectedVocabSet.has(sl)).length;
  const isFull = matchedCount === preset.slugs.length && preset.slugs.length > 0;
  const totalTerms = resolvedDocs.reduce((sum, doc) => sum + doc.termCount, 0);
  const estTokens = useMemo(() => estimateVocabTokens(resolvedDocs), [resolvedDocs]);
  const statusLabel = formatPackageStatus(matchedCount, preset.slugs.length, isFull);
  const primaryDomain = preset.domainSlug ? domainBySlug.get(preset.domainSlug) : null;

  return (
    <article
      className={`pkg-card ${isFull ? "active-pkg" : ""}`}
      data-family={primaryDomain?.familySlug}
      data-testid={`vocab-preset-${preset.id}`}
    >
      <div className="pkg-head">
        <div>
          <h3>{preset.name}</h3>
          <div className="vocab-mono-meta tabular pkg-metrics">
            {preset.slugs.length} slices · {totalTerms.toLocaleString()} terms · ~
            {estTokens.toLocaleString()} tok
          </div>
        </div>

        <div className="pkg-head-right">
          {statusLabel ? <span className="pkg-status tabular">{statusLabel}</span> : null}
          {preset.isCustom ? (
            <button
              type="button"
              className="btn-icon pkg-delete-btn"
              aria-label={`Delete saved preset ${preset.name}`}
              onClick={() => onDeleteCustomPreset(preset.id)}
            >
              <Icon name="close" small />
            </button>
          ) : null}
        </div>
      </div>

      {preset.summary ? <p className="vocab-card-summary">{preset.summary}</p> : null}

      <div className="pkg-chips">
        {preset.slugs.map((slug) => {
          const doc = vocabBySlug.get(slug);
          const famKey = doc
            ? getVocabFamilyKey(doc, domainBySlug)
            : (primaryDomain?.familySlug ?? "local");
          return (
            <button
              key={slug}
              type="button"
              className="pkg-chip"
              data-family={famKey}
              onClick={() => onInspect(slug, { sourceLabel: preset.name, slugs: preset.slugs })}
            >
              {doc?.title ?? slug}
            </button>
          );
        })}
      </div>

      <div className="pkg-foot">
        <div className="pkg-foot-primary">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onSelectPackage(preset.slugs, preset.name)}
          >
            Select preset
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onAddPackage(preset.slugs, preset.name)}
          >
            + Add to current
          </button>
        </div>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => onAttachPackage(preset.slugs)}
        >
          Attach to Composer
        </button>
      </div>
    </article>
  );
}

export function VocabPackagesView(props: VocabPackagesViewProps) {
  const {
    domains,
    allVocabs,
    vocabBySlug,
    domainBySlug,
    allPresets,
    domainFilter,
    presetSearch,
    presetType,
    selectedVocabSet,
    onDomainFilterChange,
    onPresetSearchChange,
    onPresetTypeChange,
    onSelectPackage,
    onAddPackage,
    onAttachPackage,
    onDeleteCustomPreset,
    onInspect,
  } = props;

  const familyGroups = useMemo(() => groupDomainsByFamily(domains), [domains]);

  const filteredPresets = useMemo(() => {
    const terms = presetSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return allPresets.filter(
      (preset) =>
        matchesPresetType(preset, presetType) &&
        presetMatchesDomain(preset, domainFilter, vocabBySlug) &&
        matchesPresetSearch(preset, terms, vocabBySlug),
    );
  }, [allPresets, presetType, domainFilter, presetSearch, vocabBySlug]);

  const groups = useMemo(
    () =>
      PRESET_GROUPS.map(([type, title]) => ({
        title,
        items: filteredPresets.filter((preset) => matchesPresetType(preset, type)),
      })).filter((group) => group.items.length > 0),
    [filteredPresets],
  );

  function resetFilters() {
    onPresetSearchChange("");
    onPresetTypeChange("all");
    onDomainFilterChange("all");
  }

  return (
    <div className="vocab-packages-view">
      <section className="vocab-filter-bar" aria-label="Filter presets">
        <div className="vocab-filter-row">
          <SearchField
            id="vocabSearch"
            label="Search presets"
            placeholder="Search single-session presets by title, purpose, or slice…"
            value={presetSearch}
            className="vocab-search-wrap"
            onChange={onPresetSearchChange}
          >
            <span className="search-kbd hide-mobile">/</span>
          </SearchField>

          <label className="vocab-sort-wrap">
            <span>Context</span>
            <select
              className="select vocab-context-select"
              aria-label="Filter presets by context"
              value={domainFilter}
              onChange={(e) => onDomainFilterChange(e.target.value)}
            >
              <option value="all">All {domains.length} contexts</option>
              {familyGroups.map((group) => (
                <optgroup key={group.familySlug} label={group.family}>
                  {group.domains.map((dom) => (
                    <option key={dom.slug} value={dom.slug}>
                      {dom.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <SegmentedControl
            ariaLabel="Preset type"
            options={PRESET_TYPES}
            value={presetType}
            onChange={onPresetTypeChange}
          />
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="vocab-empty-panel">
          <p>No presets match the active filters.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset preset filters
          </button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.title} className="pkg-section">
            <div className="pkg-section-title">
              <h2>{group.title}</h2>
              <span className="vocab-mono-meta tabular">
                {group.items.length} preset{group.items.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="pkg-grid">
              {group.items.map((preset) => (
                <VocabPackageCard
                  key={preset.id}
                  preset={preset}
                  allVocabs={allVocabs}
                  vocabBySlug={vocabBySlug}
                  domainBySlug={domainBySlug}
                  selectedVocabSet={selectedVocabSet}
                  onSelectPackage={onSelectPackage}
                  onAddPackage={onAddPackage}
                  onAttachPackage={onAttachPackage}
                  onDeleteCustomPreset={onDeleteCustomPreset}
                  onInspect={onInspect}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
