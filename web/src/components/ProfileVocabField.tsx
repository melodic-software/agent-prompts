import { useMemo, useState } from "react";

import type { Profile, VocabDoc } from "../domain/types.ts";
import { filterVocabDocs, resolveVocabDocs } from "../domain/vocabulary.ts";
import type { RemoteOverridesStatus } from "../state/useProfilesState.ts";
import { Icon } from "./Icons.tsx";

export function ProfileDialogBanners(props: {
  readonly confirmingClose: boolean;
  readonly onCancelDiscard: () => void;
  readonly onConfirmDiscard: () => void;
  readonly pendingImportFile: File | null;
  readonly onCancelImport: () => void;
  readonly onConfirmImport: () => void;
  readonly remoteOverridesStatus: RemoteOverridesStatus;
  readonly remoteOverridesError: string | null;
  readonly onRetryRemoteOverrides?: (() => void) | undefined;
  readonly storageWarning: string | null;
}) {
  const {
    confirmingClose,
    onCancelDiscard,
    onConfirmDiscard,
    pendingImportFile,
    onCancelImport,
    onConfirmImport,
    remoteOverridesStatus,
    remoteOverridesError,
    onRetryRemoteOverrides,
    storageWarning,
  } = props;

  return (
    <>
      {confirmingClose ? (
        <div className="dialog-confirm-bar" role="alert">
          <span>Discard unsaved profile changes?</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCancelDiscard}>
              Keep editing
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={onConfirmDiscard}>
              Discard
            </button>
          </div>
        </div>
      ) : null}

      {pendingImportFile ? (
        <div className="dialog-confirm-bar" role="alert">
          <span>
            Import backup &ldquo;{pendingImportFile.name}&rdquo;? This overwrites saved profiles and
            local items.
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCancelImport}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onConfirmImport}>
              Import JSON
            </button>
          </div>
        </div>
      ) : null}

      {remoteOverridesStatus === "loading" ? (
        <div className="inline-status-row" role="status" aria-live="polite">
          <span>Loading opt-in organization overrides…</span>
        </div>
      ) : null}

      {remoteOverridesStatus === "error" ? (
        <div className="retry-banner" role="alert">
          <span>{remoteOverridesError ?? "Could not load opt-in organization overrides."}</span>
          {onRetryRemoteOverrides ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRetryRemoteOverrides}
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {storageWarning ? (
        <div className="retry-banner" role="status">
          <span>{storageWarning}</span>
        </div>
      ) : null}
    </>
  );
}

export function ProfileSidebar(props: {
  readonly profiles: readonly Profile[];
  readonly activeId: string | undefined;
  readonly onCreate: () => void;
  readonly onSelect: (profileId: string) => void;
  readonly onExportJson: () => void;
  readonly onSelectImportFile: (file: File) => void;
}) {
  const { profiles, activeId, onCreate, onSelect, onExportJson, onSelectImportFile } = props;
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
              aria-current={active ? "true" : undefined}
              style={{
                justifyContent: "flex-start",
                width: "100%",
                background: active ? "var(--accent-soft)" : undefined,
                color: active ? "var(--accent)" : "var(--ink)",
                fontWeight: active ? 600 : undefined,
              }}
              onClick={() => onSelect(p.id)}
            >
              <span title={p.name} style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {p.name}
              </span>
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
        <label className="btn btn-secondary btn-sm file-input-label" style={{ cursor: "pointer" }}>
          Import JSON
          <input
            type="file"
            accept=".json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectImportFile(file);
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

function ProfileVocabPicker({
  query,
  filtered,
  selectedSet,
  onQueryChange,
  onToggleSlug,
}: {
  readonly query: string;
  readonly filtered: readonly VocabDoc[];
  readonly selectedSet: ReadonlySet<string>;
  readonly onQueryChange: (value: string) => void;
  readonly onToggleSlug: (slug: string) => void;
}) {
  const trimmedQuery = query.trim();

  return (
    <div className="profile-vocab-box">
      <input
        type="search"
        aria-label="Filter default vocabularies"
        className="input"
        placeholder="Filter vocabularies…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <div className="profile-vocab-list">
        {filtered.length > 0 ? (
          filtered.map((doc) => (
            <label key={doc.slug} className="vocab-popover-option">
              <input
                type="checkbox"
                checked={selectedSet.has(doc.slug)}
                onChange={() => onToggleSlug(doc.slug)}
              />
              <span className="vocab-popover-title">{doc.title}</span>
              <span className="field-hint">{doc.cluster}</span>
            </label>
          ))
        ) : (
          <div
            className="empty-state"
            role="status"
            aria-live="polite"
            style={{ padding: "12px 8px" }}
          >
            <span>
              {trimmedQuery
                ? `No vocabularies match "${trimmedQuery}".`
                : "No vocabularies available."}
            </span>
            {trimmedQuery ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onQueryChange("")}
              >
                Clear filter
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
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
  const filtered = useMemo(() => filterVocabDocs(allVocabs, query), [allVocabs, query]);
  const toggleButtonLabel = expanded ? "Done" : selectedDocs.length > 0 ? "Edit…" : "+ Select…";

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
        {disabled ? null : (
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {toggleButtonLabel}
          </button>
        )}
      </div>

      {selectedDocs.length > 0 ? (
        <div className="vocab-chip-list">
          {selectedDocs.map((doc) => (
            <span key={doc.slug} className="vocab-chip">
              <span>{doc.title}</span>
              {disabled ? null : (
                <button
                  type="button"
                  className="vocab-chip-remove"
                  aria-label={`Remove default ${doc.title}`}
                  onClick={() => toggleSlug(doc.slug)}
                >
                  <Icon name="close" small />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        <span className="field-hint">None selected</span>
      )}

      {expanded && !disabled ? (
        <ProfileVocabPicker
          query={query}
          filtered={filtered}
          selectedSet={selectedSet}
          onQueryChange={setQuery}
          onToggleSlug={toggleSlug}
        />
      ) : null}
    </div>
  );
}
