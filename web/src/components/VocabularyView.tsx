import { useEffect, useMemo, useRef, useState } from "react";

import { githubBlobUrl, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  VocabCopyMode,
  VocabDoc,
  VocabPreset,
} from "../domain/types.ts";
import {
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabTermSnippet,
  estimateVocabTokens,
  filterVocabDocs,
} from "../domain/vocabulary.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView, useMarkdownNavigation } from "./MarkdownContent.tsx";
import { VocabularyRail } from "./VocabularyRail.tsx";

interface VocabularyViewProps {
  readonly manifest: Manifest;
  readonly allVocabs: readonly VocabDoc[];
  readonly allPresets: readonly VocabPreset[];
  readonly selectedVocabIds: readonly string[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly selectedVocabs: readonly VocabDoc[];
  readonly activeVocabId: string;
  readonly search: string;
  readonly cluster: string;
  readonly copyMode: VocabCopyMode;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onClusterChange: (cluster: string) => void;
  readonly onCopyModeChange: (mode: VocabCopyMode) => void;
  readonly onSelectActiveDoc: (id: string) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onClearSelection: () => void;
  readonly onApplyPreset: (slugs: readonly string[], name?: string) => void;
  readonly onSaveCustomPreset: (name: string, slugs: readonly string[]) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onNewLocalVocab: () => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

const COPY_MODES: readonly (readonly [VocabCopyMode, string])[] = [
  ["terms", "Term list"],
  ["diagnostic", "Diagnostic prompt"],
  ["urls", "Compact URLs"],
];

function buildVocabCopyOutput(
  docs: readonly VocabDoc[],
  mode: VocabCopyMode,
  rawBase: string,
): string {
  if (mode === "diagnostic") return buildVocabDiagnosticPrompt(docs);
  if (mode === "urls") return buildVocabCompactUrls(docs, rawBase);
  return buildVocabTermSnippet(docs);
}

export function VocabularyView(props: VocabularyViewProps) {
  const {
    manifest,
    allVocabs,
    allPresets,
    selectedVocabIds,
    selectedVocabSet,
    selectedVocabs,
    activeVocabId,
    search,
    cluster,
    copyMode,
    renderView,
    refPin,
    docsByPath,
    pendingHash,
    onConsumeHash,
    onSearchChange,
    onClusterChange,
    onCopyModeChange,
    onSelectActiveDoc,
    onToggleSelect,
    onClearSelection,
    onApplyPreset,
    onSaveCustomPreset,
    onDeleteCustomPreset,
    onAttachToComposer,
    onNewLocalVocab,
    onEditLocalVocab,
    onRenderViewChange,
    onCopyText,
    onOpenDoc,
  } = props;

  const [savingPreset, setSavingPreset] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [copiedAction, setCopiedAction] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const clusters = useMemo(() => Array.from(new Set(allVocabs.map((v) => v.cluster))), [allVocabs]);
  const localCount = useMemo(() => allVocabs.filter((v) => v.isLocal).length, [allVocabs]);
  const filtered = useMemo(
    () => filterVocabDocs(allVocabs, search, cluster, selectedVocabSet),
    [allVocabs, search, cluster, selectedVocabSet],
  );

  const isIndexActive = activeVocabId === "__index__";
  const activeVocab = isIndexActive
    ? null
    : (allVocabs.find((v) => v.slug === activeVocabId || v.id === activeVocabId) ??
      filtered[0] ??
      null);
  const currentDocId = isIndexActive ? "__index__" : (activeVocab?.slug ?? "__index__");
  const activeTitle = isIndexActive ? manifest.vocabularyIndex.title : (activeVocab?.title ?? "");
  const activePath = isIndexActive ? manifest.vocabularyIndex.path : (activeVocab?.path ?? "");
  const activeContent = isIndexActive
    ? manifest.vocabularyIndex.content
    : (activeVocab?.content ?? "");

  const actionDocs = selectedVocabs.length > 0 ? selectedVocabs : activeVocab ? [activeVocab] : [];
  const estTokens = useMemo(() => estimateVocabTokens(selectedVocabs), [selectedVocabs]);
  const rawBase = rawBaseUrl(manifest, refPin);
  const blobBase = githubBlobUrl(manifest, refPin, "").replace(/\/$/, "");

  useMarkdownNavigation(
    containerRef,
    onOpenDoc,
    pendingHash,
    "vocabulary",
    currentDocId,
    onConsumeHash,
  );

  function triggerCopiedFeedback() {
    setCopiedAction(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedAction(false), 1500);
  }

  function handlePrimaryCopy() {
    if (actionDocs.length === 0) {
      void onCopyText(manifest.vocabularyIndex.content, "Copied Vocabulary Index").then(
        triggerCopiedFeedback,
      );
      return;
    }
    const text = buildVocabCopyOutput(actionDocs, copyMode, rawBase);
    const modeLabel = COPY_MODES.find(([m]) => m === copyMode)?.[1] ?? "Snippet";
    const msg =
      actionDocs.length === 1 && actionDocs[0]
        ? `Copied "${actionDocs[0].title}" (${modeLabel})`
        : `Copied ${actionDocs.length} vocabulary lists (${modeLabel})`;
    void onCopyText(text, msg).then(triggerCopiedFeedback);
  }

  function handleSavePresetSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!presetName.trim() || selectedVocabIds.length === 0) return;
    onSaveCustomPreset(presetName, selectedVocabIds);
    setPresetName("");
    setSavingPreset(false);
  }

  return (
    <div className="vocab-grid" ref={containerRef}>
      <VocabularyRail
        allVocabsCount={allVocabs.length}
        localCount={localCount}
        selectedCount={selectedVocabs.length}
        clusters={clusters}
        allPresets={allPresets}
        filtered={filtered}
        selectedVocabSet={selectedVocabSet}
        isIndexActive={isIndexActive}
        activeVocabSlug={activeVocab?.slug ?? null}
        search={search}
        cluster={cluster}
        onSearchChange={onSearchChange}
        onClusterChange={onClusterChange}
        onSelectActiveDoc={onSelectActiveDoc}
        onToggleSelect={onToggleSelect}
        onApplyPreset={onApplyPreset}
        onDeleteCustomPreset={onDeleteCustomPreset}
        onNewLocalVocab={onNewLocalVocab}
      />

      <section className="composer-surface vocab-surface" aria-label="Vocabulary workspace">
        <div className="vocab-action-bar" data-testid="vocab-action-bar">
          <div className="vocab-action-summary">
            <strong className="tabular">
              {selectedVocabs.length > 0
                ? `${selectedVocabs.length} selected · ~${estTokens.toLocaleString()} tokens`
                : activeVocab
                  ? `Viewing ${activeVocab.title} (${activeVocab.termCount} terms)`
                  : `${allVocabs.length} atomic domain lists`}
            </strong>
          </div>

          <div className="vocab-action-controls">
            <fieldset className="segmented" aria-label="Vocabulary copy mode">
              {COPY_MODES.map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={copyMode === mode}
                  onClick={() => onCopyModeChange(mode)}
                >
                  {label}
                </button>
              ))}
            </fieldset>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              data-testid="vocab-copy-btn"
              onClick={handlePrimaryCopy}
            >
              <Icon name={copiedAction ? "check" : "copy"} small />
              {copiedAction ? "Copied" : "Copy"}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              data-testid="vocab-attach-btn"
              disabled={actionDocs.length === 0}
              onClick={() => onAttachToComposer(actionDocs.map((d) => d.slug))}
            >
              Attach to Composer
            </button>

            {selectedVocabs.length > 0 ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSavingPreset((v) => !v)}
                >
                  Save preset
                </button>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => {
                    onClearSelection();
                    setSavingPreset(false);
                  }}
                >
                  Clear
                </button>
              </>
            ) : null}
          </div>
        </div>

        {savingPreset && selectedVocabs.length > 0 ? (
          <form className="vocab-save-preset-bar" onSubmit={handleSavePresetSubmit}>
            <input
              type="text"
              required
              aria-label="Preset name"
              className="input"
              placeholder="Preset name (e.g., Payments & Security)"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Save ({selectedVocabs.length})
            </button>
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={() => setSavingPreset(false)}
            >
              Cancel
            </button>
          </form>
        ) : null}

        <div className="composer-head">
          <div className="composer-title-block">
            <h1 className="page-h1" data-testid="vocab-doc-title">
              {activeTitle}
            </h1>
            {activeVocab?.summary ? (
              <p className="page-sub" style={{ marginTop: 0 }}>
                {activeVocab.summary}
              </p>
            ) : null}
            <div className="composer-meta-line">
              <span className="tag">{isIndexActive ? "Index" : activeVocab?.cluster}</span>
              {activeVocab?.isLocal ? (
                <span className="tag tag-warn">Local only</span>
              ) : (
                <span className="input-mono">{activePath}</span>
              )}
              {activeVocab ? <span className="tabular">{activeVocab.termCount} terms</span> : null}
              <span className="tabular">
                {isIndexActive
                  ? `${manifest.vocabularyIndex.lines} lines`
                  : `${activeVocab?.lines ?? 0} lines`}
              </span>
            </div>
          </div>

          <div className="composer-actions">
            {activeVocab?.isLocal ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onEditLocalVocab(activeVocab)}
              >
                Edit
              </button>
            ) : null}
            <fieldset className="segmented" aria-label="Markdown display mode">
              <button
                type="button"
                aria-pressed={renderView === "rendered"}
                onClick={() => onRenderViewChange("rendered")}
              >
                Rendered
              </button>
              <button
                type="button"
                aria-pressed={renderView === "raw"}
                onClick={() => onRenderViewChange("raw")}
              >
                Raw
              </button>
            </fieldset>
            {activePath ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void onCopyText(`${rawBase}/${activePath}`, "Copied raw GitHub URL")}
              >
                <Icon name="link" small /> Copy URL
              </button>
            ) : null}
          </div>
        </div>

        <div
          className="doc-viewport"
          style={{ maxHeight: "calc(100dvh - 300px)" }}
          data-testid="vocab-doc-viewport"
        >
          {renderView === "rendered" ? (
            <MarkdownView
              content={activeContent}
              docsByPath={docsByPath}
              currentDocPath={activePath || undefined}
              blobBase={blobBase}
            />
          ) : (
            <pre className="code-pre">{activeContent}</pre>
          )}
        </div>
      </section>
    </div>
  );
}
