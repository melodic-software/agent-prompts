import { useState } from "react";

import type { VocabCopyMode, VocabDoc } from "../domain/types.ts";
import { estimateVocabTokens, getVocabDomainKey } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";

const COPY_MODES: readonly (readonly [VocabCopyMode, string])[] = [
  ["terms", "Term list"],
  ["diagnostic", "Diagnostic"],
  ["urls", "Compact URLs"],
];

interface VocabSelectionTrayProps {
  readonly selectedVocabs: readonly VocabDoc[];
  readonly suggestions: readonly VocabDoc[];
  readonly copyMode: VocabCopyMode;
  readonly copiedAction: boolean;
  readonly onCopyModeChange: (mode: VocabCopyMode) => void;
  readonly onCopySelected: () => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onSaveCustomPreset: (name: string, slugs: readonly string[]) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onClearSelection: () => void;
}

export function VocabSelectionTray(props: VocabSelectionTrayProps) {
  const {
    selectedVocabs,
    suggestions,
    copyMode,
    copiedAction,
    onCopyModeChange,
    onCopySelected,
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
          </div>

          <div className="tray-primary-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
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

            <button
              type="button"
              className="btn btn-secondary btn-sm tray-expand-mobile"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Hide ▴" : "More ▾"}
            </button>
          </div>

          <div className="tray-secondary tray-manage-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSavingPackage((v) => !v)}
            >
              Save package
            </button>

            <button type="button" className="btn btn-quiet btn-sm" onClick={handleClear}>
              Clear
            </button>
          </div>
        </div>
      </div>

      {savingPackage ? (
        <form className="tray-save-form" onSubmit={handleSaveSubmit}>
          <input
            type="text"
            required
            aria-label="Package name"
            className="input"
            placeholder="Package name (e.g. 2D Cozy Tactical Roguelite)"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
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
            <span key={doc.slug} className="tray-chip" data-domain={getVocabDomainKey(doc)}>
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
              data-domain={getVocabDomainKey(doc)}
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
