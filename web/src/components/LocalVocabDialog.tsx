import { useEffect, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import { stripOwnTitle } from "../state/backup.ts";
import { type DraftStore, useDraft, useModalDialog } from "../state/uiHooks.ts";
import type { LocalVocabPayload } from "../state/useVocabularyState.ts";
import { Icon } from "./Icons.tsx";

const DEFAULT_LOCAL_VOCAB_BODY =
  "## Core Concepts\n\n- Term one\n- Term two\n\n## Failure Modes\n\n- Edge case";

interface LocalVocabDialogProps {
  readonly open: boolean;
  readonly existing: VocabDoc | null;
  readonly clusters: readonly string[];
  readonly drafts: DraftStore;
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
  readonly onDelete: (slug: string) => void;
  readonly onCancel: () => void;
}

function LocalVocabFooter({
  existing,
  validationError,
  onDelete,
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
            onClick={() => onDelete(existing.slug)}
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
          <button type="submit" className="btn btn-primary">
            Save list
          </button>
        </div>
      </div>
    </>
  );
}

export function LocalVocabDialog(props: LocalVocabDialogProps) {
  const { open, existing, clusters, drafts, onSave, onDelete } = props;
  const { fields, isDirty, patch, clear } = useDraft(drafts, `list:${existing?.slug ?? "new"}`, {
    title: existing?.title ?? "",
    cluster: existing?.cluster ?? "Custom",
    summary: existing?.summary ?? "",
    body: existing ? stripOwnTitle(existing) : DEFAULT_LOCAL_VOCAB_BODY,
  });
  const { title, cluster, summary, body } = fields;
  const [validationError, setValidationError] = useState("");

  function onClose() {
    clear();
    props.onClose();
  }

  const { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard } =
    useModalDialog({ open, onClose, isDirty });

  useEffect(() => {
    if (open) setValidationError("");
  }, [open]);

  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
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
                  patch({ title: e.target.value });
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
                onChange={(e) => patch({ cluster: e.target.value })}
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
              onChange={(e) => patch({ summary: e.target.value })}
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
                patch({ body: e.target.value });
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
            onDelete={(slug) => {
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
