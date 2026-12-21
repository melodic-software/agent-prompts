import { useMemo } from "react";

import type { VocabDoc, VocabPreset } from "../domain/types.ts";
import { estimateVocabTokens, getVocabDomainKey, resolveVocabDocs } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";

interface VocabPackagesViewProps {
  readonly allVocabs: readonly VocabDoc[];
  readonly allPresets: readonly VocabPreset[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onSelectPackage: (slugs: readonly string[], name: string) => void;
  readonly onAddPackage: (slugs: readonly string[], name: string) => void;
  readonly onAttachPackage: (slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onInspect: (slug: string) => void;
}

interface PackageGroup {
  readonly title: string;
  readonly items: readonly VocabPreset[];
}

interface VocabPackageCardProps {
  readonly preset: VocabPreset;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onSelectPackage: (slugs: readonly string[], name: string) => void;
  readonly onAddPackage: (slugs: readonly string[], name: string) => void;
  readonly onAttachPackage: (slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onInspect: (slug: string) => void;
}

function formatPackageStatus(matchedCount: number, total: number, isFull: boolean): string | null {
  if (matchedCount <= 0) return null;
  return isFull ? "Active ✓" : `${matchedCount}/${total} selected`;
}

function VocabPackageCard(props: VocabPackageCardProps) {
  const {
    preset,
    allVocabs,
    vocabBySlug,
    selectedVocabSet,
    onSelectPackage,
    onAddPackage,
    onAttachPackage,
    onDeleteCustomPreset,
    onInspect,
  } = props;

  const resolvedDocs = resolveVocabDocs(allVocabs, preset.slugs);
  const matchedCount = preset.slugs.filter((sl) => selectedVocabSet.has(sl)).length;
  const isFull = matchedCount === preset.slugs.length && preset.slugs.length > 0;
  const totalTerms = resolvedDocs.reduce((sum, doc) => sum + doc.termCount, 0);
  const estTokens = estimateVocabTokens(resolvedDocs);
  const statusLabel = formatPackageStatus(matchedCount, preset.slugs.length, isFull);

  return (
    <article
      className={`pkg-card ${isFull ? "active-pkg" : ""}`}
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
              aria-label={`Delete saved package ${preset.name}`}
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
          const domKey = doc ? getVocabDomainKey(doc) : (preset.domainSlug ?? "local");
          return (
            <button
              key={slug}
              type="button"
              className="pkg-chip"
              data-domain={domKey}
              onClick={() => onInspect(slug)}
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
            Select package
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
    allVocabs,
    allPresets,
    selectedVocabSet,
    onSelectPackage,
    onAddPackage,
    onAttachPackage,
    onDeleteCustomPreset,
    onInspect,
  } = props;

  const vocabBySlug = useMemo(() => new Map(allVocabs.map((d) => [d.slug, d])), [allVocabs]);

  const groups = useMemo<readonly PackageGroup[]>(() => {
    const custom = allPresets.filter((p) => p.isCustom);
    const domainLocal = allPresets.filter((p) => !p.isCustom && p.domainSlug !== null);
    const crossDomain = allPresets.filter((p) => !p.isCustom && p.domainSlug === null);
    const result: PackageGroup[] = [];
    if (custom.length > 0) result.push({ title: "Your Saved Packages", items: custom });
    if (domainLocal.length > 0) {
      result.push({ title: "Game-Dev & Visual Starter Packages", items: domainLocal });
    }
    if (crossDomain.length > 0) {
      result.push({ title: "Cross-Domain Starter Packages", items: crossDomain });
    }
    return result;
  }, [allPresets]);

  return (
    <div className="vocab-packages-view">
      {groups.map((group) => (
        <section key={group.title} className="pkg-section">
          <div className="pkg-section-title">
            <h2>{group.title}</h2>
            <span className="vocab-mono-meta tabular">
              {group.items.length} package{group.items.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="pkg-grid">
            {group.items.map((preset) => (
              <VocabPackageCard
                key={preset.id}
                preset={preset}
                allVocabs={allVocabs}
                vocabBySlug={vocabBySlug}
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
      ))}
    </div>
  );
}
