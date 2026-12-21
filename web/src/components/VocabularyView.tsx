import { useEffect, useMemo, useRef, useState } from "react";

import { githubBlobUrl, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  VocabCopyMode,
  VocabDensity,
  VocabDoc,
  VocabDomain,
  VocabPreset,
  VocabSortMode,
  VocabViewMode,
} from "../domain/types.ts";
import {
  buildRelatedGraph,
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabTermSnippet,
  getSelectionSuggestions,
} from "../domain/vocabulary.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { useMarkdownNavigation } from "./MarkdownContent.tsx";
import { type CuratorDialogMode, VocabCuratorDialog } from "./VocabCuratorDialog.tsx";
import { VocabSelectionTray } from "./VocabSelectionTray.tsx";
import { VocabViewBody } from "./VocabViewBody.tsx";

export interface VocabularyViewProps {
  readonly manifest: Manifest;
  readonly allVocabs: readonly VocabDoc[];
  readonly localVocabs: readonly VocabDoc[];
  readonly allPresets: readonly VocabPreset[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly selectedVocabs: readonly VocabDoc[];
  readonly vocabMode: VocabViewMode;
  readonly activeDomainSlug: string | null;
  readonly allDomainFilter: string;
  readonly activeSubGroup: string;
  readonly inspectingVocabId: string | null;
  readonly search: string;
  readonly scope: string;
  readonly sort: VocabSortMode;
  readonly density: VocabDensity;
  readonly page: number;
  readonly onlySelected: boolean;
  readonly copyMode: VocabCopyMode;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onModeChange: (mode: VocabViewMode) => void;
  readonly onDrillDomain: (slug: string, subGroup?: string) => void;
  readonly onAllDomainFilterChange: (slug: string) => void;
  readonly onSubGroupChange: (subGroup: string) => void;
  readonly onInspectVocab: (slug: string | null) => void;
  readonly onSearchChange: (value: string) => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onSortChange: (sort: VocabSortMode) => void;
  readonly onDensityChange: (density: VocabDensity) => void;
  readonly onPageChange: (page: number) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
  readonly onCopyModeChange: (mode: VocabCopyMode) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onClearSelection: () => void;
  readonly onApplyPreset: (slugs: readonly string[], name?: string) => void;
  readonly onAddPreset: (slugs: readonly string[], name?: string) => void;
  readonly onApplyImportedSlugs: (slugs: readonly string[], additive: boolean) => void;
  readonly onSaveCustomPreset: (name: string, slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onNewLocalVocab: () => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

const COPY_LABELS: Readonly<Record<VocabCopyMode, string>> = {
  terms: "Term list",
  diagnostic: "Diagnostic",
  urls: "Compact URLs",
};

function buildCopyOutput(docs: readonly VocabDoc[], mode: VocabCopyMode, rawBase: string): string {
  if (mode === "diagnostic") return buildVocabDiagnosticPrompt(docs);
  if (mode === "urls") return buildVocabCompactUrls(docs, rawBase);
  return buildVocabTermSnippet(docs);
}

function resolveCurrentVocabDocId(
  inspectingDoc: VocabDoc | null,
  activeDomain: VocabDomain | null,
): string {
  if (inspectingDoc) return inspectingDoc.slug;
  if (activeDomain) return `domain:${activeDomain.slug}`;
  return "__index__";
}

export function VocabularyView(props: VocabularyViewProps) {
  const { manifest, allVocabs, allPresets, selectedVocabSet, selectedVocabs } = props;

  const [curatorMode, setCuratorMode] = useState<CuratorDialogMode>(null);
  const [curatorDomainSlug, setCuratorDomainSlug] = useState<string | null>(null);
  const [copiedAction, setCopiedAction] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const relatedGraph = useMemo(() => buildRelatedGraph(allVocabs), [allVocabs]);
  const domainOrder = useMemo(
    () => new Map(manifest.vocabDomains.map((d, idx) => [d.slug, idx])),
    [manifest.vocabDomains],
  );
  const domainBySlug = useMemo(
    () => new Map(manifest.vocabDomains.map((d) => [d.slug, d])),
    [manifest.vocabDomains],
  );

  const inspectingDoc = useMemo(() => {
    if (!props.inspectingVocabId) return null;
    return (
      allVocabs.find(
        (v) => v.slug === props.inspectingVocabId || v.id === props.inspectingVocabId,
      ) ?? null
    );
  }, [allVocabs, props.inspectingVocabId]);

  const activeDomain = props.activeDomainSlug
    ? (domainBySlug.get(props.activeDomainSlug) ?? null)
    : null;

  const suggestions = useMemo(
    () => getSelectionSuggestions(selectedVocabSet, allVocabs, relatedGraph, 6),
    [selectedVocabSet, allVocabs, relatedGraph],
  );

  const rawBase = rawBaseUrl(manifest, props.refPin);
  const blobBase = githubBlobUrl(manifest, props.refPin, "").replace(/\/$/, "");
  const currentDocId = resolveCurrentVocabDocId(inspectingDoc, activeDomain);

  useMarkdownNavigation({
    containerRef,
    onOpenDoc: props.onOpenDoc,
    pendingHash: props.pendingHash,
    currentTab: "vocabulary",
    currentDocId,
    onConsumeHash: props.onConsumeHash,
  });

  function triggerCopiedFeedback() {
    setCopiedAction(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedAction(false), 1500);
  }

  function handleInspect(slug: string) {
    props.onInspectVocab(slug);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDrillDomain(slug: string, subGroup = "all") {
    props.onDrillDomain(slug, subGroup);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCopySingle(doc: VocabDoc) {
    const text = buildCopyOutput([doc], props.copyMode, rawBase);
    const label = COPY_LABELS[props.copyMode];
    void props.onCopyText(text, `Copied "${doc.title}" (${label})`);
  }

  function handleCopySelected() {
    if (selectedVocabs.length === 0) return;
    const text = buildCopyOutput(selectedVocabs, props.copyMode, rawBase);
    const label = COPY_LABELS[props.copyMode];
    const msg =
      selectedVocabs.length === 1 && selectedVocabs[0]
        ? `Copied "${selectedVocabs[0].title}" (${label})`
        : `Copied ${selectedVocabs.length} vocabulary slices (${label})`;
    void props.onCopyText(text, msg).then(triggerCopiedFeedback);
  }

  function openCurator(mode: "recommend" | "import", domainSlug?: string | null) {
    setCuratorDomainSlug(domainSlug ?? props.activeDomainSlug ?? null);
    setCuratorMode(mode);
  }

  const domainPresetCount = activeDomain
    ? allPresets.filter((p) => p.domainSlug === activeDomain.slug).length
    : 0;

  return (
    <div
      className={`vocab-shell ${selectedVocabs.length > 0 ? "has-selection-tray" : ""}`}
      ref={containerRef}
    >
      <section className="vocab-hero">
        <div>
          <h1 className="page-h1">Domain vocabulary</h1>
          <p className="page-sub">
            Start broad at the domain level and drill down from universal foundations into
            composable specialties, or search across all {allVocabs.length} atomic lists
            immediately.
          </p>
        </div>
        <div className="vocab-hero-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openCurator("recommend")}
          >
            Ask agent to pick
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openCurator("import")}
          >
            Import slugs
          </button>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            data-testid="new-local-vocab-btn"
            onClick={props.onNewLocalVocab}
          >
            + Local
          </button>
        </div>
      </section>

      <div className="vocab-mode-tabs" role="tablist" aria-label="Vocabulary view modes">
        <div className="vocab-mode-tabs-left">
          <button
            type="button"
            role="tab"
            className="vocab-mode-tab"
            aria-selected={!inspectingDoc && props.vocabMode === "domains"}
            onClick={() => props.onModeChange("domains")}
          >
            Explore by Domain{" "}
            <span className="mode-count tabular">{manifest.vocabDomains.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            className="vocab-mode-tab"
            aria-selected={!inspectingDoc && props.vocabMode === "all"}
            onClick={() => props.onModeChange("all")}
          >
            All Lists <span className="mode-count tabular">{allVocabs.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            className="vocab-mode-tab"
            aria-selected={!inspectingDoc && props.vocabMode === "packages"}
            onClick={() => props.onModeChange("packages")}
          >
            Packages &amp; Presets <span className="mode-count tabular">{allPresets.length}</span>
          </button>
        </div>
        <span className="vocab-mono-meta hide-mobile">
          3-hop SSOT: vocabulary/README.md → &lt;domain&gt;/README.md → &lt;slug&gt;.md
        </span>
      </div>

      <VocabViewBody
        viewProps={props}
        inspectingDoc={inspectingDoc}
        activeDomain={activeDomain}
        domainBySlug={domainBySlug}
        domainOrder={domainOrder}
        relatedGraph={relatedGraph}
        domainPresetCount={domainPresetCount}
        rawBase={rawBase}
        blobBase={blobBase}
        onInspect={handleInspect}
        onDrillDomain={handleDrillDomain}
        onCopySingle={handleCopySingle}
        onOpenRecommend={(slug) => openCurator("recommend", slug)}
      />

      <VocabSelectionTray
        selectedVocabs={selectedVocabs}
        suggestions={suggestions}
        copyMode={props.copyMode}
        copiedAction={copiedAction}
        onCopyModeChange={props.onCopyModeChange}
        onCopySelected={handleCopySelected}
        onAttachToComposer={props.onAttachToComposer}
        onSaveCustomPreset={props.onSaveCustomPreset}
        onToggleSelect={props.onToggleSelect}
        onInspect={handleInspect}
        onClearSelection={props.onClearSelection}
      />

      <VocabCuratorDialog
        mode={curatorMode}
        initialDomainSlug={curatorDomainSlug}
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        hasExistingSelection={selectedVocabs.length > 0}
        rawBase={rawBase}
        onClose={() => setCuratorMode(null)}
        onSwitchMode={(next) => setCuratorMode(next)}
        onCopyPrompt={(text) => props.onCopyText(text, "Copied agent curation prompt")}
        onApplySlugs={props.onApplyImportedSlugs}
      />
    </div>
  );
}
