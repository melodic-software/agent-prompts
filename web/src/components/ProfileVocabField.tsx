import { useMemo, useState } from "react";

import type { Profile, VocabDoc } from "../domain/types.ts";
import { filterVocabDocs, resolveVocabDocs } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";

export function ProfileSidebar(props: {
  readonly profiles: readonly Profile[];
  readonly activeId: string | undefined;
  readonly onCreate: () => void;
  readonly onSelect: (profileId: string) => void;
  readonly onExportJson: () => void;
  readonly onImportJson: (file: File) => void;
}) {
  const { profiles, activeId, onCreate, onSelect, onExportJson, onImportJson } = props;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="field-label">Profiles</span>
        <button type="button" className="btn btn-quiet btn-sm" onClick={onCreate}>
          + New
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {profiles.map((p) => {
          const active = p.id === activeId;
          return (
            <button
              key={p.id}
              type="button"
              className="btn btn-quiet btn-sm"
              style={{
                justifyContent: "flex-start",
                width: "100%",
                background: active ? "var(--accent-soft)" : undefined,
                color: active ? "var(--accent)" : "var(--ink)",
                fontWeight: active ? 600 : undefined,
              }}
              onClick={() => onSelect(p.id)}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          borderTop: "var(--hairline) solid var(--border)",
          paddingTop: 10,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
          Export JSON
        </button>
        <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
          Import JSON
          <input
            type="file"
            accept=".json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </div>
  );
}

interface ProfileVocabFieldProps {
  readonly allVocabs: readonly VocabDoc[];
  readonly selectedSlugs: readonly string[];
  readonly disabled: boolean;
  readonly onChange: (slugs: readonly string[]) => void;
}

export function ProfileVocabField(props: ProfileVocabFieldProps) {
  const { allVocabs, selectedSlugs, disabled, onChange } = props;
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");

  const selectedDocs = useMemo(
    () => resolveVocabDocs(allVocabs, selectedSlugs),
    [allVocabs, selectedSlugs],
  );
  const selectedSet = useMemo(() => new Set(selectedDocs.map((d) => d.slug)), [selectedDocs]);
  const filtered = useMemo(
    () => filterVocabDocs(allVocabs, query, "All", selectedSet),
    [allVocabs, query, selectedSet],
  );

  function toggleSlug(slug: string) {
    if (disabled) return;
    const validSlugs = selectedDocs.map((d) => d.slug);
    if (selectedSet.has(slug)) {
      onChange(validSlugs.filter((s) => s !== slug));
    } else {
      onChange([...validSlugs, slug]);
    }
  }

  return (
    <div className="field">
      <div className="field-label">
        <span>
          Default vocabularies{" "}
          <span className="field-hint">Optional — auto-attached to prompts</span>
        </span>
        {!disabled ? (
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Done" : selectedDocs.length > 0 ? "Edit…" : "+ Select…"}
          </button>
        ) : null}
      </div>

      {selectedDocs.length > 0 ? (
        <div className="vocab-chip-list">
          {selectedDocs.map((doc) => (
            <span key={doc.slug} className="vocab-chip">
              <span>{doc.title}</span>
              {!disabled ? (
                <button
                  type="button"
                  className="vocab-chip-remove"
                  aria-label={`Remove default ${doc.title}`}
                  onClick={() => toggleSlug(doc.slug)}
                >
                  <Icon name="close" small />
                </button>
              ) : null}
            </span>
          ))}
        </div>
      ) : (
        <span className="field-hint">None selected</span>
      )}

      {expanded && !disabled ? (
        <div className="profile-vocab-box">
          <input
            type="search"
            aria-label="Filter default vocabularies"
            className="input"
            placeholder="Filter vocabularies…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="profile-vocab-list">
            {filtered.map((doc) => (
              <label key={doc.slug} className="vocab-popover-option">
                <input
                  type="checkbox"
                  checked={selectedSet.has(doc.slug)}
                  onChange={() => toggleSlug(doc.slug)}
                />
                <span className="vocab-popover-title">{doc.title}</span>
                <span className="field-hint">{doc.cluster}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
