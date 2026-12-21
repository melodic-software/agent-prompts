import { useEffect, useMemo, useRef, useState } from "react";

import type { OutputMode, VocabDoc, VocabPreset } from "../domain/types.ts";
import { estimateVocabTokens, filterVocabDocs } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";

interface VocabPickerCardProps {
  readonly allVocabs: readonly VocabDoc[];
  readonly presets: readonly VocabPreset[];
  readonly attachedVocabs: readonly VocabDoc[];
  readonly outputMode: OutputMode;
  readonly isExplicitSessionOverride: boolean;
  readonly onChangeVocabs: (slugs: readonly string[]) => void;
  readonly onBrowseAll: () => void;
}

export function VocabPickerCard(props: VocabPickerCardProps) {
  const {
    allVocabs,
    presets,
    attachedVocabs,
    outputMode,
    isExplicitSessionOverride,
    onChangeVocabs,
    onBrowseAll,
  } = props;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onDocClick(event: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const attachedSet = useMemo(() => new Set(attachedVocabs.map((v) => v.slug)), [attachedVocabs]);
  const filtered = useMemo(
    () => filterVocabDocs(allVocabs, query, "All", attachedSet),
    [allVocabs, query, attachedSet],
  );
  const clusters = useMemo(() => Array.from(new Set(filtered.map((d) => d.cluster))), [filtered]);

  const repoCount = attachedVocabs.filter((v) => !v.isLocal && Boolean(v.path)).length;
  const localCount = attachedVocabs.length - repoCount;
  const estTokens = useMemo(() => estimateVocabTokens(attachedVocabs), [attachedVocabs]);

  const skippedProfileDefaultInTaskOnly =
    outputMode === "task-only" && !isExplicitSessionOverride && attachedVocabs.length > 0;

  const sizeBadge = (() => {
    if (attachedVocabs.length === 0 || skippedProfileDefaultInTaskOnly) return null;
    if (outputMode === "compact") {
      const parts: string[] = [];
      if (repoCount > 0) parts.push(`${repoCount} URL${repoCount === 1 ? "" : "s"}`);
      if (localCount > 0) parts.push(`${localCount} local inline`);
      return parts.join(" + ");
    }
    return `+~${estTokens.toLocaleString()} tokens`;
  })();

  function toggleSlug(slug: string) {
    if (attachedSet.has(slug)) {
      onChangeVocabs(attachedVocabs.filter((v) => v.slug !== slug).map((v) => v.slug));
    } else {
      onChangeVocabs([...attachedVocabs.map((v) => v.slug), slug]);
    }
  }

  function applyPreset(slugs: readonly string[]) {
    const valid = slugs.filter((s) => allVocabs.some((v) => v.slug === s));
    onChangeVocabs(valid);
  }

  return (
    <div className="vocab-picker-card" data-testid="composer-vocab-card">
      <div className="vocab-picker-top">
        <div className="vocab-picker-heading">
          <strong>Domain vocabulary</strong>
          {sizeBadge ? <span className="tag tag-accent tabular">{sizeBadge}</span> : null}
          {skippedProfileDefaultInTaskOnly ? (
            <span className="field-hint">
              Profile default skipped in Task only{" "}
              <button
                type="button"
                className="md-rel-link"
                onClick={() => onChangeVocabs(attachedVocabs.map((v) => v.slug))}
              >
                Include anyway
              </button>
            </span>
          ) : attachedVocabs.length === 0 ? (
            <span className="field-hint">Optional domain terms attached to prompt</span>
          ) : null}
        </div>

        <div className="vocab-picker-controls">
          <div className="popover-anchor" ref={anchorRef}>
            <button
              ref={triggerRef}
              type="button"
              className="btn btn-secondary btn-sm"
              aria-expanded={open}
              aria-controls="vocabPickerPopover"
              data-testid="add-vocab-btn"
              onClick={() => setOpen((v) => !v)}
            >
              <Icon name="plus" small /> Add vocabulary…
            </button>

            <div
              id="vocabPickerPopover"
              className="vocab-picker-popover"
              hidden={!open}
              data-testid="vocab-picker-popover"
            >
              <div className="search-wrap">
                <label htmlFor="composerVocabSearch" className="sr-only">
                  Search vocabularies
                </label>
                <span className="search-icon">
                  <Icon name="search" small />
                </span>
                <input
                  ref={inputRef}
                  id="composerVocabSearch"
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  className="input"
                  placeholder="Search domains or terms…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              {!query.trim() && presets.length > 0 ? (
                <div className="vocab-popover-presets">
                  <div className="rules-group-label" style={{ paddingTop: 2 }}>
                    Presets
                  </div>
                  <div className="preset-chips">
                    {presets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="preset-chip"
                        title={preset.summary}
                        onClick={() => applyPreset(preset.slugs)}
                      >
                        {preset.name} ({preset.slugs.length})
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="vocab-popover-list">
                {clusters.length > 0 ? (
                  clusters.map((cluster) => (
                    <div key={cluster}>
                      <div className="rules-group-label">{cluster}</div>
                      {filtered
                        .filter((d) => d.cluster === cluster)
                        .map((doc) => {
                          const checked = attachedSet.has(doc.slug);
                          return (
                            <label key={doc.slug} className="vocab-popover-option">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSlug(doc.slug)}
                              />
                              <span className="vocab-popover-title">{doc.title}</span>
                              <span className="vocab-term-badge tabular">{doc.termCount}</span>
                            </label>
                          );
                        })}
                    </div>
                  ))
                ) : (
                  <div className="field-hint" style={{ padding: "12px 8px", textAlign: "center" }}>
                    No matching vocabularies.
                  </div>
                )}
              </div>
            </div>
          </div>

          {attachedVocabs.length > 0 ? (
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={() => onChangeVocabs([])}
            >
              Clear
            </button>
          ) : null}

          <button type="button" className="btn btn-quiet btn-sm" onClick={onBrowseAll}>
            Browse all
          </button>
        </div>
      </div>

      {attachedVocabs.length > 0 ? (
        <div className="vocab-chip-list">
          {attachedVocabs.map((doc) => (
            <span key={doc.slug} className="vocab-chip">
              <span>{doc.title}</span>
              {doc.isLocal ? <span className="tag tag-warn">Local</span> : null}
              <button
                type="button"
                className="vocab-chip-remove"
                aria-label={`Remove ${doc.title}`}
                onClick={() => toggleSlug(doc.slug)}
              >
                <Icon name="close" small />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
