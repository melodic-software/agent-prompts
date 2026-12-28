import { useMemo } from "react";

import { matchesSearchTerms, parseSearchTerms } from "../domain/filter.ts";
import type { AppRoute } from "../domain/routing.ts";
import type {
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabPreset,
  VocabPresetType,
} from "../domain/types.ts";
import {
  buildVocabCompactUrls,
  estimateVocabTokens,
  getVocabFamilyKey,
  groupDomainsByFamily,
  presetMatchesDomain,
  resolveVocabDocs,
} from "../domain/vocabulary.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SearchField } from "./SearchField.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

interface VocabPresetsViewProps {
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly allPresets: readonly VocabPreset[];
  readonly domainFilter: string;
  readonly presetSearch: string;
  readonly presetType: VocabPresetType;
  readonly activePresetId?: string | null;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly rawBase?: string;
  readonly shareUrlFor?: (route: AppRoute) => string;
  readonly onDomainFilterChange: (domainSlug: string) => void;
  readonly onPresetSearchChange: (value: string) => void;
  readonly onPresetTypeChange: (type: VocabPresetType) => void;
  readonly onActivePresetChange?: (presetId: string | null) => void;
  readonly onSelectPreset: (slugs: readonly string[], name: string) => void;
  readonly onAddPreset: (slugs: readonly string[], name: string) => void;
  readonly onAttachPreset: (slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onCopyText?: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
}

interface VocabPresetCardProps
  extends Pick<
    VocabPresetsViewProps,
    | "allVocabs"
    | "vocabBySlug"
    | "domainBySlug"
    | "selectedVocabSet"
    | "onSelectPreset"
    | "onAddPreset"
    | "onAttachPreset"
    | "onDeleteCustomPreset"
    | "onInspect"
  > {
  readonly preset: VocabPreset;
  readonly isHighlighted: boolean;
  readonly copiedKey: string | null;
  readonly hasRawBase: boolean;
  readonly onCopyPresetLink: (preset: VocabPreset) => void;
  readonly onCopyPresetRawUrls: (preset: VocabPreset, docs: readonly VocabDoc[]) => void;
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
  const sliceFields = preset.slugs.flatMap((slug) => {
    const doc = vocabBySlug.get(slug);
    return doc ? [doc.title, doc.slug, doc.domain] : [slug];
  });
  return matchesSearchTerms([preset.name, preset.summary, ...sliceFields], terms);
}

function matchesPresetType(preset: VocabPreset, presetType: VocabPresetType): boolean {
  if (presetType === "all") return true;
  if (presetType === "saved") return Boolean(preset.isCustom);
  if (presetType === "cross") return !preset.isCustom && preset.domainSlug === null;
  return !preset.isCustom && preset.domainSlug !== null;
}

function PresetCopyButton(props: {
  readonly copied: boolean;
  readonly icon: "link" | "code";
  readonly label: string;
  readonly testId: string;
  readonly ariaLabel: string;
  readonly title: string;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`btn btn-quiet btn-sm${props.copied ? " btn-copied" : ""}`}
      data-testid={props.testId}
      aria-label={props.ariaLabel}
      title={props.title}
      onClick={props.onClick}
    >
      <Icon name={props.copied ? "check" : props.icon} small />{" "}
      {props.copied ? "Copied" : props.label}
    </button>
  );
}

function VocabPresetCard(props: VocabPresetCardProps) {
  const { preset, allVocabs, vocabBySlug, domainBySlug, selectedVocabSet } = props;
  const resolvedDocs = useMemo(
    () => resolveVocabDocs(allVocabs, preset.slugs),
    [allVocabs, preset.slugs],
  );
  const nonLocalDocs = useMemo(
    () => resolvedDocs.filter((doc) => !doc.isLocal && Boolean(doc.path)),
    [resolvedDocs],
  );
  const matchedCount = preset.slugs.filter((sl) => selectedVocabSet.has(sl)).length;
  const isFull = matchedCount === preset.slugs.length && preset.slugs.length > 0;
  const totalTerms = resolvedDocs.reduce((sum, doc) => sum + doc.termCount, 0);
  const estTokens = useMemo(() => estimateVocabTokens(resolvedDocs), [resolvedDocs]);
  const statusLabel = formatPackageStatus(matchedCount, preset.slugs.length, isFull);
  const primaryDomain = preset.domainSlug ? domainBySlug.get(preset.domainSlug) : null;
  const cardClass = `vocab-preset-card${isFull ? " active-preset" : ""}${props.isHighlighted ? " preset-highlight" : ""}`;

  return (
    <article
      className={cardClass}
      data-family={primaryDomain?.familySlug}
      data-preset-id={preset.id}
      data-testid={`vocab-preset-${preset.id}`}
    >
      <div className="vocab-preset-head">
        <div>
          <h3>{preset.name}</h3>
          <div className="vocab-mono-meta tabular vocab-preset-metrics">
            {preset.slugs.length} slices · {totalTerms.toLocaleString()} terms · ~
            {estTokens.toLocaleString()} tok
          </div>
        </div>

        <div className="vocab-preset-head-right">
          {statusLabel ? <span className="vocab-preset-status tabular">{statusLabel}</span> : null}
          {preset.isCustom ? (
            <button
              type="button"
              className="btn-icon vocab-preset-delete-btn"
              aria-label={`Delete saved preset ${preset.name}`}
              onClick={() => props.onDeleteCustomPreset(preset.id)}
            >
              <Icon name="close" small />
            </button>
          ) : null}
        </div>
      </div>

      {preset.summary ? <p className="vocab-card-summary">{preset.summary}</p> : null}

      <div className="vocab-preset-chips">
        {preset.slugs.map((slug) => {
          const doc = vocabBySlug.get(slug);
          const famKey = doc ? getVocabFamilyKey(doc) : (primaryDomain?.familySlug ?? "local");
          return (
            <button
              key={slug}
              type="button"
              className="vocab-preset-chip"
              data-family={famKey}
              onClick={() =>
                props.onInspect(slug, { sourceLabel: preset.name, slugs: preset.slugs })
              }
            >
              {doc?.title ?? slug}
            </button>
          );
        })}
      </div>

      <div className="vocab-preset-foot">
        <div className="vocab-preset-foot-primary">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => props.onSelectPreset(preset.slugs, preset.name)}
          >
            Select preset
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => props.onAddPreset(preset.slugs, preset.name)}
          >
            + Add to current
          </button>
        </div>
        <div className="vocab-preset-foot-primary">
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => props.onAttachPreset(preset.slugs)}
          >
            Attach to Composer
          </button>
          {preset.isCustom ? null : (
            <PresetCopyButton
              copied={props.copiedKey === `link:${preset.id}`}
              icon="link"
              label="Copy link"
              testId={`preset-copy-link-${preset.id}`}
              ariaLabel={`Copy link to ${preset.name} preset`}
              title="Copy shareable page link"
              onClick={() => props.onCopyPresetLink(preset)}
            />
          )}
          {!preset.isCustom && nonLocalDocs.length > 0 && props.hasRawBase ? (
            <PresetCopyButton
              copied={props.copiedKey === `raw:${preset.id}`}
              icon="code"
              label="Copy raw URLs"
              testId={`preset-copy-raw-urls-${preset.id}`}
              ariaLabel={`Copy raw URLs for ${preset.name} slices (for AI agents)`}
              title="Copy raw GitHub URLs for AI agents"
              onClick={() => props.onCopyPresetRawUrls(preset, nonLocalDocs)}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function VocabPresetsView({
  domains,
  allVocabs,
  vocabBySlug,
  domainBySlug,
  allPresets,
  domainFilter,
  presetSearch,
  presetType,
  activePresetId = null,
  selectedVocabSet,
  rawBase = "",
  shareUrlFor,
  onDomainFilterChange,
  onPresetSearchChange,
  onPresetTypeChange,
  onActivePresetChange,
  onSelectPreset,
  onAddPreset,
  onAttachPreset,
  onDeleteCustomPreset,
  onCopyText,
  onInspect,
}: VocabPresetsViewProps) {
  const { copiedKey, markCopied } = useCopiedKey();
  const familyGroups = useMemo(() => groupDomainsByFamily(domains), [domains]);

  const filteredPresets = useMemo(() => {
    const terms = parseSearchTerms(presetSearch);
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

  function handleSearchChange(value: string) {
    onPresetSearchChange(value);
    onActivePresetChange?.(null);
  }

  function handleTypeChange(type: VocabPresetType) {
    onPresetTypeChange(type);
    onActivePresetChange?.(null);
  }

  function resetFilters() {
    onPresetSearchChange("");
    onPresetTypeChange("all");
    onDomainFilterChange("all");
    onActivePresetChange?.(null);
  }

  function handleCopyPresetLink(preset: VocabPreset) {
    if (!shareUrlFor || !onCopyText) return;
    const url = shareUrlFor({
      kind: "vocab-presets",
      presetId: preset.id,
      domain: "all",
      sel: [],
    });
    void onCopyText(url, "Copied shareable link", () => markCopied(`link:${preset.id}`));
  }

  function handleCopyPresetRawUrls(preset: VocabPreset, docs: readonly VocabDoc[]) {
    if (!rawBase || !onCopyText) return;
    const text = buildVocabCompactUrls(docs, rawBase);
    void onCopyText(text, `Copied raw URLs for "${preset.name}"`, () =>
      markCopied(`raw:${preset.id}`),
    );
  }

  return (
    <div className="vocab-presets-view">
      <search className="vocab-filter-bar" aria-label="Filter presets">
        <div className="vocab-filter-row">
          <SearchField
            id="vocabSearch"
            label="Search presets"
            placeholder="Search single-session presets by title, purpose, or slice…"
            value={presetSearch}
            className="vocab-search-wrap"
            onChange={handleSearchChange}
          >
            <span className="search-kbd hide-mobile" aria-hidden="true">
              /
            </span>
          </SearchField>

          <label className="vocab-sort-wrap">
            <span>Context</span>
            <select
              className="select vocab-context-select"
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
            onChange={handleTypeChange}
          />
        </div>
      </search>

      {groups.length === 0 ? (
        <div className="vocab-empty-panel" aria-live="polite">
          <p>No presets match the active filters.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset preset filters
          </button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.title} className="vocab-preset-section">
            <div className="vocab-preset-section-title">
              <h2>{group.title}</h2>
              <span className="vocab-mono-meta tabular">
                {group.items.length} preset{group.items.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="vocab-preset-grid">
              {group.items.map((preset) => (
                <VocabPresetCard
                  key={preset.id}
                  preset={preset}
                  allVocabs={allVocabs}
                  vocabBySlug={vocabBySlug}
                  domainBySlug={domainBySlug}
                  selectedVocabSet={selectedVocabSet}
                  isHighlighted={activePresetId === preset.id}
                  copiedKey={copiedKey}
                  hasRawBase={Boolean(rawBase)}
                  onSelectPreset={onSelectPreset}
                  onAddPreset={onAddPreset}
                  onAttachPreset={onAttachPreset}
                  onDeleteCustomPreset={onDeleteCustomPreset}
                  onCopyPresetLink={handleCopyPresetLink}
                  onCopyPresetRawUrls={handleCopyPresetRawUrls}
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
