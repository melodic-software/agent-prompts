import { useState } from "react";

import type { VocabCopyMode, VocabDoc } from "../domain/types.ts";
import { estimateVocabTokens, getVocabFamilyKey } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

export const COPY_LABELS: Readonly<Record<VocabCopyMode, string>> = {
  terms: "Term list",
  diagnostic: "Diagnostic",
  urls: "Compact URLs",
};

const COPY_MODES: readonly (readonly [VocabCopyMode, string])[] = [
  ["terms", COPY_LABELS.terms],
  ["diagnostic", COPY_LABELS.diagnostic],
  ["urls", COPY_LABELS.urls],
];

interface VocabSelectionTrayProps {
  readonly selectedVocabs: readonly VocabDoc[];
  readonly suggestions: readonly VocabDoc[];
  readonly copyMode: VocabCopyMode;
  readonly copiedAction: boolean;
  readonly copiedLink?: boolean;
  readonly shareableCount?: number | undefined;
  readonly onCopyModeChange: (mode: VocabCopyMode) => void;
  readonly onCopySelected: () => void;
  readonly onCopyShareLink?: (() => void) | undefined;
  readonly onOrchestrate?: (() => void) | undefined;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onSaveCustomPreset: (name: string, slugs: readonly string[]) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onClearSelection: () => void;
}

function TrayManageActions({
  copiedLink,
  shareCount,
  onCopyShareLink,
  onToggleSave,
  onClear,
}: {
  readonly copiedLink: boolean;
  readonly shareCount: number;
  readonly onCopyShareLink?: (() => void) | undefined;
  readonly onToggleSave: () => void;
  readonly onClear: () => void;
}) {
  return (
    <div className="tray-secondary tray-manage-actions">
      {onCopyShareLink ? (
        <button
          type="button"
          className={`btn btn-secondary btn-sm${copiedLink ? " btn-copied" : ""}`}
          data-testid="tray-copy-link-btn"
          aria-label={`Copy link with ${shareCount} selected slices`}
          title="Copy shareable page link"
          onClick={onCopyShareLink}
        >
          <Icon name={copiedLink ? "check" : "link"} small /> {copiedLink ? "Copied" : "Copy link"}
        </button>
      ) : null}

      <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleSave}>
        Save preset
      </button>

      <button type="button" className="btn btn-quiet btn-sm" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}

export function VocabSelectionTray(props: VocabSelectionTrayProps) {
  const {
    selectedVocabs,
    suggestions,
    copyMode,
    copiedAction,
    copiedLink = false,
    shareableCount,
    onCopyModeChange,
    onCopySelected,
    onCopyShareLink,
    onOrchestrate,
    onAttachToComposer,
    onSaveCustomPreset,
    onToggleSelect,
    onInspect,
    onClearSelection,
  } = props;

  const [expanded, setExpanded] = useState(false);
  const [savingPackage, setSavingPackage] = useState(false);
  const [packageName, setPackageName] = useState("");

  if (selectedVocabs.length === 0) return null;

  const totalTerms = selectedVocabs.reduce((sum, doc) => sum + doc.termCount, 0);
  const estTokens = estimateVocabTokens(selectedVocabs);
  const copyIcon = copiedAction ? "check" : "copy";
  const copyLabel = copiedAction ? "Copied" : "Copy";

  function handleSaveSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = packageName.trim();
    if (!clean) return;
    onSaveCustomPreset(
      clean,
      selectedVocabs.map((d) => d.slug),
    );
    setPackageName("");
    setSavingPackage(false);
  }

  function handleClear() {
    onClearSelection();
    setSavingPackage(false);
    setExpanded(false);
  }

  return (
    <aside
      className={`vocab-tray ${expanded ? "is-expanded" : ""}`}
      aria-label="Selected vocabulary package"
      data-testid="vocab-action-bar"
    >
      <div className="tray-top">
        <div className="tray-summary">
          <span className="tray-count tabular">{selectedVocabs.length} selected</span>
          <span className="tray-metrics tabular">
            <span className="tray-desktop-only">{totalTerms.toLocaleString()} terms · </span>~
            {estTokens.toLocaleString()} tok
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm tray-expand-desktop"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Hide slices" : "Show slices"}
          </button>
        </div>

        <div className="tray-actions">
          <div className="tray-secondary tray-copy-mode-wrap">
            <SegmentedControl
              ariaLabel="Vocabulary copy mode"
              options={COPY_MODES}
              value={copyMode}
              onChange={onCopyModeChange}
            />
          </div>

          <div className="tray-primary-actions">
            <button
              type="button"
              className={`btn btn-primary btn-sm${copiedAction ? " btn-copied" : ""}`}
              data-testid="vocab-copy-btn"
              onClick={onCopySelected}
            >
              <Icon name={copyIcon} small />
              {copyLabel}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              data-testid="vocab-attach-btn"
              onClick={() => onAttachToComposer(selectedVocabs.map((d) => d.slug))}
            >
              Attach<span className="tray-desktop-only"> to Composer</span>
            </button>

            {onOrchestrate ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                data-testid="tray-orchestrate-btn"
                disabled={selectedVocabs.length === 0}
                onClick={onOrchestrate}
              >
                <Icon name="code" small /> Orchestrate
              </button>
            ) : null}

            <button
              type="button"
              className="btn btn-secondary btn-sm tray-expand-mobile"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Hide ▴" : "More ▾"}
            </button>
          </div>

          <TrayManageActions
            copiedLink={copiedLink}
            shareCount={shareableCount ?? selectedVocabs.length}
            onCopyShareLink={onCopyShareLink}
            onToggleSave={() => setSavingPackage((v) => !v)}
            onClear={handleClear}
          />
        </div>
      </div>

      {savingPackage ? (
        <form className="tray-save-form" onSubmit={handleSaveSubmit}>
          <input
            type="text"
            required
            aria-label="Preset name"
            className="input"
            placeholder="Preset name (e.g. 2D Cozy Tactical Roguelite)"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm tabular">
            Save ({selectedVocabs.length})
          </button>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => setSavingPackage(false)}
          >
            Cancel
          </button>
        </form>
      ) : null}

      {expanded ? (
        <div className="tray-row-sub">
          {selectedVocabs.map((doc) => (
            <span key={doc.slug} className="tray-chip" data-family={getVocabFamilyKey(doc)}>
              <button type="button" className="tray-chip-title" onClick={() => onInspect(doc.slug)}>
                {doc.title}
              </button>
              <button
                type="button"
                className="tray-chip-rm"
                aria-label={`Remove ${doc.title}`}
                onClick={() => onToggleSelect(doc.slug)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {suggestions.length > 0 ? (
        <div className="tray-row-sub tray-suggestions">
          <span className="tray-sub-label">Often paired with your selection:</span>
          {suggestions.map((doc) => (
            <button
              key={doc.slug}
              type="button"
              className="suggest-chip"
              data-family={getVocabFamilyKey(doc)}
              title={`${doc.domain} · ${doc.summary}`}
              onClick={() => onToggleSelect(doc.slug)}
            >
              <span className="dom-dot" />+ {doc.title}
            </button>
          ))}
        </div>
      ) : null}
    </aside>
  );
}
