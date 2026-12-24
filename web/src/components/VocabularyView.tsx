import { useMemo, useRef, useState } from "react";

import {
  type AppRoute,
  buildShareUrl as buildShareUrlHelper,
  defaultPagesBaseUrl,
} from "../domain/routing.ts";
import { blobBaseUrl, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  VocabCopyMode,
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabViewMode,
} from "../domain/types.ts";
import {
  buildRelatedGraph,
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabTermSnippet,
  getSelectionSuggestions,
  presetMatchesDomain,
} from "../domain/vocabulary.ts";
import { scrollElementIntoView, useCopiedKey } from "../state/uiHooks.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import type { useVocabularyState } from "../state/useVocabularyState.ts";
import { useMarkdownNavigation } from "./MarkdownContent.tsx";
import { type CuratorDialogMode, VocabCuratorDialog } from "./VocabCuratorDialog.tsx";
import { VocabOrchestrateDialog } from "./VocabOrchestrateDialog.tsx";
import { COPY_LABELS, VocabSelectionTray } from "./VocabSelectionTray.tsx";
import { VocabViewBody } from "./VocabViewBody.tsx";

export interface VocabOrchestrateTarget {
  readonly docs: readonly VocabDoc[];
  readonly selectedMarkdown?: string | undefined;
  readonly titleLabel?: string | undefined;
}

export interface VocabularyViewProps {
  readonly manifest: Manifest;
  readonly vocab: ReturnType<typeof useVocabularyState>;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onNewLocalVocab: () => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
  readonly buildShareUrl?: (route: AppRoute) => string;
}

function buildCopyOutput(docs: readonly VocabDoc[], mode: VocabCopyMode, rawBase: string): string {
  if (mode === "diagnostic") return buildVocabDiagnosticPrompt(docs);
  if (mode === "urls") return buildVocabCompactUrls(docs, rawBase);
  return buildVocabTermSnippet(docs);
}

function resolveCurrentVocabDocId(
  inspectingDoc: VocabDoc | null,
  activeDomain: VocabDomain | null,
  vocabMode: VocabViewMode,
): string {
  if (inspectingDoc) return inspectingDoc.slug;
  if (activeDomain) return `domain:${activeDomain.slug}`;
  if (vocabMode === "flows") return "__flows__";
  return "__index__";
}

export function VocabularyView(props: VocabularyViewProps) {
  const { manifest, vocab } = props;
  const { allVocabs, allVocabPresets: allPresets, selectedVocabSet, selectedVocabs } = vocab;

  const [curatorMode, setCuratorMode] = useState<CuratorDialogMode>(null);
  const [curatorDomainSlug, setCuratorDomainSlug] = useState<string | null>(null);
  const [orchestrateTarget, setOrchestrateTarget] = useState<VocabOrchestrateTarget | null>(null);
  const { copiedKey, markCopied } = useCopiedKey();
  const containerRef = useRef<HTMLDivElement>(null);

  const vocabBySlug = useMemo(() => new Map(allVocabs.map((d) => [d.slug, d])), [allVocabs]);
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
    if (!vocab.inspectingVocabId) return null;
    return (
      vocabBySlug.get(vocab.inspectingVocabId) ??
      allVocabs.find((v) => v.id === vocab.inspectingVocabId) ??
      null
    );
  }, [allVocabs, vocabBySlug, vocab.inspectingVocabId]);

  const activeDomain = vocab.activeDomainSlug
    ? (domainBySlug.get(vocab.activeDomainSlug) ?? null)
    : null;

  const suggestions = useMemo(
    () => getSelectionSuggestions(selectedVocabSet, allVocabs, relatedGraph, 6, vocabBySlug),
    [selectedVocabSet, allVocabs, relatedGraph, vocabBySlug],
  );

  const rawBase = rawBaseUrl(manifest, props.refPin);
  const blobBase = blobBaseUrl(manifest, props.refPin);
  const currentDocId = resolveCurrentVocabDocId(inspectingDoc, activeDomain, vocab.vocabMode);

  const shareUrlFor = useMemo(
    () =>
      props.buildShareUrl ??
      ((route: AppRoute) => buildShareUrlHelper(defaultPagesBaseUrl(manifest.repo), route)),
    [props.buildShareUrl, manifest.repo],
  );

  const nonLocalSelectedSlugs = useMemo(
    () => selectedVocabs.filter((doc) => !doc.isLocal).map((doc) => doc.slug),
    [selectedVocabs],
  );

  useMarkdownNavigation({
    containerRef,
    onOpenDoc: props.onOpenDoc,
    pendingHash: props.pendingHash,
    currentTab: "vocabulary",
    currentDocId,
    onConsumeHash: props.onConsumeHash,
  });

  function handleInspect(slug: string, context?: VocabInspectContext | null) {
    vocab.setInspectingVocabId(slug, context);
    scrollElementIntoView(containerRef.current);
  }

  function handleDrillDomain(slug: string, subGroup = "all") {
    vocab.drillIntoDomain(slug, subGroup);
    scrollElementIntoView(containerRef.current);
  }

  function handleCopySingle(doc: VocabDoc) {
    const text = buildCopyOutput([doc], vocab.vocabCopyMode, rawBase);
    const label = COPY_LABELS[vocab.vocabCopyMode];
    void props.onCopyText(text, `Copied "${doc.title}" (${label})`);
  }

  function handleCopySelected() {
    if (selectedVocabs.length === 0) return;
    const text = buildCopyOutput(selectedVocabs, vocab.vocabCopyMode, rawBase);
    const label = COPY_LABELS[vocab.vocabCopyMode];
    const msg =
      selectedVocabs.length === 1 && selectedVocabs[0]
        ? `Copied "${selectedVocabs[0].title}" (${label})`
        : `Copied ${selectedVocabs.length} vocabulary slices (${label})`;
    void props.onCopyText(text, msg, () => markCopied("selected"));
  }

  function handleCopyTrayLink() {
    const url = shareUrlFor(vocab.currentVocabRoute);
    void props.onCopyText(url, "Copied shareable link", () => markCopied("tray-link"));
  }

  function handleCopyStageBrief(text: string, label: string) {
    void props.onCopyText(text, `Copied brief for ${label}`);
  }

  function openCurator(mode: "recommend" | "import", domainSlug?: string | null) {
    setCuratorDomainSlug(domainSlug ?? vocab.activeDomainSlug ?? null);
    setCuratorMode(mode);
  }

  const domainPresetCount = useMemo(() => {
    if (!activeDomain) return 0;
    return allPresets.filter((p) => presetMatchesDomain(p, activeDomain.slug, vocabBySlug)).length;
  }, [activeDomain, allPresets, vocabBySlug]);

  return (
    <div
      className={`vocab-shell ${selectedVocabs.length > 0 ? "has-selection-tray" : ""}`}
      ref={containerRef}
    >
      <section className="vocab-hero">
        <div>
          <h1 className="page-h1">Domain vocabulary</h1>
          <p className="page-sub">
            Follow a Guided Flow from early prototype to maintenance, explore{" "}
            <span className="tabular">{manifest.vocabDomains.length}</span> domains, or filter all{" "}
            <span className="tabular">{allVocabs.length}</span> vocabulary slices by scope.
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

      <nav className="vocab-mode-tabs" aria-label="Vocabulary view modes">
        <div className="vocab-mode-tabs-left">
          <button
            type="button"
            className="vocab-mode-tab"
            title="End-to-end staged lifecycle from cheap throwaway Pre-Vis to maintenance"
            aria-pressed={!inspectingDoc && vocab.vocabMode === "flows"}
            onClick={() => vocab.setVocabMode("flows")}
          >
            Guided Flows <span className="mode-count tabular">{manifest.vocabFlows.length}</span>
          </button>
          <button
            type="button"
            className="vocab-mode-tab"
            title="Jump straight into a Bounded Context to inspect its specialist slices"
            aria-pressed={!inspectingDoc && vocab.vocabMode === "domains"}
            onClick={() => vocab.setVocabMode("domains")}
          >
            Explore by Domain{" "}
            <span className="mode-count tabular">{manifest.vocabDomains.length}</span>
          </button>
          <button
            type="button"
            className="vocab-mode-tab"
            title="Search and filter every vocabulary slice by execution-substrate Scope"
            aria-pressed={!inspectingDoc && vocab.vocabMode === "all"}
            onClick={() => vocab.setVocabMode("all")}
          >
            All Lists <span className="mode-count tabular">{allVocabs.length}</span>
          </button>
          <button
            type="button"
            className="vocab-mode-tab"
            title="Single-session task bundles for audits, sweeps, and focused craft"
            aria-pressed={!inspectingDoc && vocab.vocabMode === "packages"}
            onClick={() => vocab.setVocabMode("packages")}
          >
            Presets <span className="mode-count tabular">{allPresets.length}</span>
          </button>
        </div>
        <span className="vocab-mono-meta hide-mobile">
          3-hop SSOT: vocabulary/README.md → &lt;domain&gt;/README.md → &lt;slug&gt;.md
        </span>
      </nav>

      <VocabViewBody
        viewProps={props}
        inspectingDoc={inspectingDoc}
        activeDomain={activeDomain}
        vocabBySlug={vocabBySlug}
        domainBySlug={domainBySlug}
        domainOrder={domainOrder}
        relatedGraph={relatedGraph}
        domainPresetCount={domainPresetCount}
        rawBase={rawBase}
        blobBase={blobBase}
        shareUrlFor={shareUrlFor}
        nonLocalSelectedSlugs={nonLocalSelectedSlugs}
        onInspect={handleInspect}
        onDrillDomain={handleDrillDomain}
        onCopySingle={handleCopySingle}
        onCopyStageBrief={handleCopyStageBrief}
        onOpenRecommend={(slug) => openCurator("recommend", slug)}
        onOpenOrchestrate={setOrchestrateTarget}
      />

      <VocabSelectionTray
        selectedVocabs={selectedVocabs}
        suggestions={suggestions}
        copyMode={vocab.vocabCopyMode}
        copiedAction={copiedKey === "selected"}
        copiedLink={copiedKey === "tray-link"}
        shareableCount={nonLocalSelectedSlugs.length}
        onCopyModeChange={vocab.setVocabCopyMode}
        onCopySelected={handleCopySelected}
        onCopyShareLink={nonLocalSelectedSlugs.length > 0 ? handleCopyTrayLink : undefined}
        onOrchestrate={() =>
          setOrchestrateTarget({
            docs: selectedVocabs,
            titleLabel: `${selectedVocabs.length} selected slices`,
          })
        }
        onAttachToComposer={props.onAttachToComposer}
        onSaveCustomPreset={vocab.saveCustomPreset}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={(slug) =>
          handleInspect(slug, {
            sourceLabel: "Selected slices",
            slugs: selectedVocabs.map((d) => d.slug),
          })
        }
        onClearSelection={vocab.clearVocabSelection}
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
        onApplySlugs={vocab.applyImportedSlugs}
      />

      <VocabOrchestrateDialog
        open={orchestrateTarget !== null}
        docs={orchestrateTarget?.docs ?? []}
        rawBase={rawBase}
        selectedMarkdown={orchestrateTarget?.selectedMarkdown}
        titleLabel={orchestrateTarget?.titleLabel}
        onClose={() => setOrchestrateTarget(null)}
        onCopyText={props.onCopyText}
      />
    </div>
  );
}
