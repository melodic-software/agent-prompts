import { useEffect, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import { stripOwnTitle } from "../state/backup.ts";
import { useModalDialog } from "../state/uiHooks.ts";
import type { LocalVocabPayload } from "../state/useVocabularyState.ts";
import { Icon } from "./Icons.tsx";

const DEFAULT_LOCAL_VOCAB_BODY =
  "## Core Concepts\n\n- Term one\n- Term two\n\n## Failure Modes\n\n- Edge case";

interface LocalVocabDialogProps {
  readonly open: boolean;
  readonly existing: VocabDoc | null;
  readonly clusters: readonly string[];
  readonly onClose: () => void;
  readonly onSave: (payload: LocalVocabPayload) => void;
  readonly onDelete: (slug: string) => void;
}

function DiscardChangesBar({
  onCancel,
  onDiscard,
}: {
  readonly onCancel: () => void;
  readonly onDiscard: () => void;
}) {
  return (
    <div className="dialog-confirm-bar" role="alert">
      <span>Discard unsaved changes to this vocabulary list?</span>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          Keep editing
        </button>
        <button type="button" className="btn btn-danger btn-sm" onClick={onDiscard}>
          Discard
        </button>
      </div>
    </div>
  );
}

interface LocalVocabFooterProps {
  readonly existing: VocabDoc | null;
  readonly validationError: string;
  readonly confirmDelete: boolean;
  readonly canSubmit: boolean;
  readonly onRequestDelete: () => void;
  readonly onCancelDelete: () => void;
  readonly onConfirmDelete: (slug: string) => void;
  readonly onCancel: () => void;
}

function LocalVocabFooter({
  existing,
  validationError,
  confirmDelete,
  canSubmit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onCancel,
}: LocalVocabFooterProps) {
  return (
    <>
      {validationError ? (
        <p
          id="lvValidationError"
          className="field-hint"
          role="alert"
          style={{ color: "var(--danger)", margin: 0 }}
        >
          {validationError}
        </p>
      ) : null}

      {confirmDelete && existing ? (
        <div className="callout">
          <span>Delete this local vocabulary list?</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCancelDelete}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onConfirmDelete(existing.slug)}
            >
              Delete list
            </button>
          </div>
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingTop: 4,
        }}
      >
        {existing ? (
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            style={{ color: "var(--danger)" }}
            onClick={onRequestDelete}
          >
            Delete
          </button>
        ) : (
          <span />
        )}
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
            Save list
          </button>
        </div>
      </div>
    </>
  );
}

export function LocalVocabDialog(props: LocalVocabDialogProps) {
  const { open, existing, clusters, onClose, onSave, onDelete } = props;
  const initialTitle = existing?.title ?? "";
  const initialCluster = existing?.cluster ?? "Custom";
  const initialSummary = existing?.summary ?? "";
  const initialBody = existing ? stripOwnTitle(existing) : DEFAULT_LOCAL_VOCAB_BODY;

  const [title, setTitle] = useState(initialTitle);
  const [cluster, setCluster] = useState(initialCluster);
  const [summary, setSummary] = useState(initialSummary);
  const [body, setBody] = useState(initialBody);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [validationError, setValidationError] = useState("");

  const isDirty =
    title !== initialTitle ||
    cluster !== initialCluster ||
    summary !== initialSummary ||
    body !== initialBody;

  const { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard } =
    useModalDialog({
      open,
      onClose,
      isDirty,
    });

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle);
    setCluster(initialCluster);
    setSummary(initialSummary);
    setBody(initialBody);
    setConfirmDelete(false);
    setValidationError("");
  }, [open, initialTitle, initialCluster, initialSummary, initialBody]);

  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
  const canSubmit = Boolean(trimmedTitle && trimmedBody);
  const titleInvalid = Boolean(validationError && !trimmedTitle);
  const bodyInvalid = Boolean(validationError && !trimmedBody);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trimmedTitle || !trimmedBody) {
      setValidationError("Title and Markdown term list cannot be empty.");
      return;
    }
    setValidationError("");
    onSave({
      existingSlug: existing?.slug ?? null,
      title: trimmedTitle,
      cluster: cluster.trim() || "Custom",
      summary: summary.trim(),
      body: trimmedBody,
    });
    onClose();
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="localVocabDialogTitle">
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="localVocabDialogTitle">
              {existing ? "Edit local vocabulary" : "New local vocabulary list"}
            </h2>
            <p>Stored strictly in browser storage and included in JSON backups.</p>
          </div>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close dialog"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <form className="dialog-body" onSubmit={handleSubmit}>
          {confirmingClose ? (
            <DiscardChangesBar onCancel={cancelDiscard} onDiscard={confirmDiscard} />
          ) : null}

          <div className="two-col">
            <div className="field">
              <label className="field-label" htmlFor="lvTitle">
                Title
              </label>
              <input
                id="lvTitle"
                type="text"
                required
                className="input"
                placeholder="e.g., Billing Domain"
                aria-invalid={titleInvalid || undefined}
                aria-describedby={titleInvalid ? "lvValidationError" : undefined}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (validationError) setValidationError("");
                }}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="lvCluster">
                Cluster
              </label>
              <input
                id="lvCluster"
                type="text"
                list="vocabClusterOptions"
                className="input"
                placeholder="Custom"
                value={cluster}
                onChange={(e) => setCluster(e.target.value)}
              />
              <datalist id="vocabClusterOptions">
                <option value="Custom" />
                {clusters.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="lvSummary">
              When to load
            </label>
            <input
              id="lvSummary"
              type="text"
              className="input"
              placeholder="Ledger invariants, invoicing, proration, and settlement flows"
              aria-describedby="lvSummaryHint"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
            <span id="lvSummaryHint" className="field-hint">
              Optional one-line summary
            </span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="lvBody">
              Markdown term list
            </label>
            <textarea
              id="lvBody"
              required
              className="textarea"
              rows={9}
              aria-invalid={bodyInvalid || undefined}
              aria-describedby={bodyInvalid ? "lvBodyHint lvValidationError" : "lvBodyHint"}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (validationError) setValidationError("");
              }}
            />
            <span id="lvBodyHint" className="field-hint">
              Use ## headings and - bullets
            </span>
          </div>

          <LocalVocabFooter
            existing={existing}
            validationError={validationError}
            confirmDelete={confirmDelete}
            canSubmit={canSubmit}
            onRequestDelete={() => setConfirmDelete(true)}
            onCancelDelete={() => setConfirmDelete(false)}
            onConfirmDelete={(slug) => {
              onDelete(slug);
              onClose();
            }}
            onCancel={requestClose}
          />
        </form>
      </div>
    </dialog>
  );
}
