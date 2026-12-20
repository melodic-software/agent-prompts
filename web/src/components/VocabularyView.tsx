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

function formatVocabActionSummary(
  selectedCount: number,
  estTokens: number,
  activeVocab: VocabDoc | null,
  allVocabsCount: number,
): string {
  if (selectedCount > 0) {
    return `${selectedCount} selected · ~${estTokens.toLocaleString()} tokens`;
  }
  if (activeVocab) {
    return `Viewing ${activeVocab.title} (${activeVocab.termCount} terms)`;
  }
  return `${allVocabsCount} atomic domain lists`;
}

function buildVocabCopyMessage(docs: readonly VocabDoc[], copyMode: VocabCopyMode): string {
  const modeLabel = COPY_MODES.find(([m]) => m === copyMode)?.[1] ?? "Snippet";
  if (docs.length === 1 && docs[0]) {
    return `Copied "${docs[0].title}" (${modeLabel})`;
  }
  return `Copied ${docs.length} vocabulary lists (${modeLabel})`;
}

interface VocabActionBarProps {
  readonly summaryText: string;
  readonly copyMode: VocabCopyMode;
  readonly copiedAction: boolean;
  readonly selectedCount: number;
  readonly actionDocs: readonly VocabDoc[];
  readonly savingPreset: boolean;
  readonly presetName: string;
  readonly onCopyModeChange: (mode: VocabCopyMode) => void;
  readonly onPrimaryCopy: () => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onToggleSavePreset: () => void;
  readonly onClearSelection: () => void;
  readonly onPresetNameChange: (value: string) => void;
  readonly onSavePresetSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  readonly onCancelSavePreset: () => void;
}

function VocabActionBar(props: VocabActionBarProps) {
  return (
    <>
      <div className="vocab-action-bar" data-testid="vocab-action-bar">
        <div className="vocab-action-summary">
          <strong className="tabular">{props.summaryText}</strong>
        </div>

        <div className="vocab-action-controls">
          <fieldset className="segmented" aria-label="Vocabulary copy mode">
            {COPY_MODES.map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={props.copyMode === mode}
                onClick={() => props.onCopyModeChange(mode)}
              >
                {label}
              </button>
            ))}
          </fieldset>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            data-testid="vocab-copy-btn"
            onClick={props.onPrimaryCopy}
          >
            <Icon name={props.copiedAction ? "check" : "copy"} small />
            {props.copiedAction ? "Copied" : "Copy"}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            data-testid="vocab-attach-btn"
            disabled={props.actionDocs.length === 0}
            onClick={() => props.onAttachToComposer(props.actionDocs.map((d) => d.slug))}
          >
            Attach to Composer
          </button>

          {props.selectedCount > 0 ? (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={props.onToggleSavePreset}
              >
                Save preset
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={props.onClearSelection}
              >
                Clear
              </button>
            </>
          ) : null}
        </div>
      </div>

      {props.savingPreset && props.selectedCount > 0 ? (
        <form className="vocab-save-preset-bar" onSubmit={props.onSavePresetSubmit}>
          <input
            type="text"
            required
            aria-label="Preset name"
            className="input"
            placeholder="Preset name (e.g., Payments & Security)"
            value={props.presetName}
            onChange={(e) => props.onPresetNameChange(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Save ({props.selectedCount})
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={props.onCancelSavePreset}>
            Cancel
          </button>
        </form>
      ) : null}
    </>
  );
}

interface VocabDocHeaderProps {
  readonly title: string;
  readonly path: string;
  readonly lines: number;
  readonly isIndexActive: boolean;
  readonly activeVocab: VocabDoc | null;
  readonly renderView: RenderView;
  readonly rawBase: string;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
}

function VocabDocHeader(props: VocabDocHeaderProps) {
  const { activeVocab } = props;
  return (
    <div className="composer-head">
      <div className="composer-title-block">
        <h1 className="page-h1" data-testid="vocab-doc-title">
          {props.title}
        </h1>
        {activeVocab?.summary ? (
          <p className="page-sub" style={{ marginTop: 0 }}>
            {activeVocab.summary}
          </p>
        ) : null}
        <div className="composer-meta-line">
          <span className="tag">{props.isIndexActive ? "Index" : activeVocab?.cluster}</span>
          {activeVocab?.isLocal ? (
            <span className="tag tag-warn">Local only</span>
          ) : (
            <span className="input-mono">{props.path}</span>
          )}
          {activeVocab ? <span className="tabular">{activeVocab.termCount} terms</span> : null}
          <span className="tabular">{props.lines} lines</span>
        </div>
      </div>

      <div className="composer-actions">
        {activeVocab?.isLocal ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => props.onEditLocalVocab(activeVocab)}
          >
            Edit
          </button>
        ) : null}
        <fieldset className="segmented" aria-label="Markdown display mode">
          <button
            type="button"
            aria-pressed={props.renderView === "rendered"}
            onClick={() => props.onRenderViewChange("rendered")}
          >
            Rendered
          </button>
          <button
            type="button"
            aria-pressed={props.renderView === "raw"}
            onClick={() => props.onRenderViewChange("raw")}
          >
            Raw
          </button>
        </fieldset>
        {props.path ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              void props.onCopyText(`${props.rawBase}/${props.path}`, "Copied raw GitHub URL")
            }
          >
            <Icon name="link" small /> Copy URL
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function VocabularyView(props: VocabularyViewProps) {
  const { manifest, allVocabs, selectedVocabSet, selectedVocabs, activeVocabId, search, cluster } =
    props;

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
  const activeDoc = isIndexActive ? manifest.vocabularyIndex : activeVocab;
  const activeTitle = activeDoc?.title ?? "";
  const activePath = activeDoc?.path ?? "";
  const activeContent = activeDoc?.content ?? "";
  const activeLines = activeDoc?.lines ?? 0;

  const actionDocs = selectedVocabs.length > 0 ? selectedVocabs : activeVocab ? [activeVocab] : [];
  const estTokens = useMemo(() => estimateVocabTokens(selectedVocabs), [selectedVocabs]);
  const rawBase = rawBaseUrl(manifest, props.refPin);
  const blobBase = githubBlobUrl(manifest, props.refPin, "").replace(/\/$/, "");
  const summaryText = formatVocabActionSummary(
    selectedVocabs.length,
    estTokens,
    activeVocab,
    allVocabs.length,
  );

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

  function handlePrimaryCopy() {
    const text =
      actionDocs.length === 0
        ? manifest.vocabularyIndex.content
        : buildVocabCopyOutput(actionDocs, props.copyMode, rawBase);
    const msg =
      actionDocs.length === 0
        ? "Copied Vocabulary Index"
        : buildVocabCopyMessage(actionDocs, props.copyMode);
    void props.onCopyText(text, msg).then(triggerCopiedFeedback);
  }

  function handleSavePresetSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!presetName.trim() || props.selectedVocabIds.length === 0) return;
    props.onSaveCustomPreset(presetName, props.selectedVocabIds);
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
        allPresets={props.allPresets}
        filtered={filtered}
        selectedVocabSet={selectedVocabSet}
        isIndexActive={isIndexActive}
        activeVocabSlug={activeVocab?.slug ?? null}
        search={search}
        cluster={cluster}
        onSearchChange={props.onSearchChange}
        onClusterChange={props.onClusterChange}
        onSelectActiveDoc={props.onSelectActiveDoc}
        onToggleSelect={props.onToggleSelect}
        onApplyPreset={props.onApplyPreset}
        onDeleteCustomPreset={props.onDeleteCustomPreset}
        onNewLocalVocab={props.onNewLocalVocab}
      />

      <section className="composer-surface vocab-surface" aria-label="Vocabulary workspace">
        <VocabActionBar
          summaryText={summaryText}
          copyMode={props.copyMode}
          copiedAction={copiedAction}
          selectedCount={selectedVocabs.length}
          actionDocs={actionDocs}
          savingPreset={savingPreset}
          presetName={presetName}
          onCopyModeChange={props.onCopyModeChange}
          onPrimaryCopy={handlePrimaryCopy}
          onAttachToComposer={props.onAttachToComposer}
          onToggleSavePreset={() => setSavingPreset((v) => !v)}
          onClearSelection={() => {
            props.onClearSelection();
            setSavingPreset(false);
          }}
          onPresetNameChange={setPresetName}
          onSavePresetSubmit={handleSavePresetSubmit}
          onCancelSavePreset={() => setSavingPreset(false)}
        />

        <VocabDocHeader
          title={activeTitle}
          path={activePath}
          lines={activeLines}
          isIndexActive={isIndexActive}
          activeVocab={activeVocab}
          renderView={props.renderView}
          rawBase={rawBase}
          onEditLocalVocab={props.onEditLocalVocab}
          onRenderViewChange={props.onRenderViewChange}
          onCopyText={props.onCopyText}
        />

        <div
          className="doc-viewport"
          style={{ maxHeight: "calc(100dvh - 300px)" }}
          data-testid="vocab-doc-viewport"
        >
          {props.renderView === "rendered" ? (
            <MarkdownView
              content={activeContent}
              docsByPath={props.docsByPath}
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
