import { useEffect, useRef, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import type { LocalVocabPayload } from "../state/useVocabularyState.ts";
import { Icon } from "./Icons.tsx";

interface LocalVocabDialogProps {
  readonly open: boolean;
  readonly existing: VocabDoc | null;
  readonly clusters: readonly string[];
  readonly onClose: () => void;
  readonly onSave: (payload: LocalVocabPayload) => void;
  readonly onDelete: (slug: string) => void;
}

export function LocalVocabDialog(props: LocalVocabDialogProps) {
  const { open, existing, clusters, onClose, onSave, onDelete } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [cluster, setCluster] = useState("Custom");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setTitle(existing?.title ?? "");
      setCluster(existing?.cluster ?? "Custom");
      setSummary(existing?.summary ?? "");
      setBody(
        existing?.content ??
          "## Core Concepts\n\n- Term one\n- Term two\n\n## Failure Modes\n\n- Edge case",
      );
      setConfirmDelete(false);
      setValidationError("");
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open, existing]);

  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
  const canSubmit = Boolean(trimmedTitle && trimmedBody);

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
    <dialog ref={dialogRef} aria-labelledby="localVocabDialogTitle" onClose={onClose}>
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="localVocabDialogTitle">
              {existing ? "Edit local vocabulary" : "New local vocabulary list"}
            </h2>
            <p>Stored strictly in browser storage and included in JSON backups.</p>
          </div>
          <button type="button" className="btn-icon" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <form className="dialog-body" onSubmit={handleSubmit}>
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
              When to load <span className="field-hint">Optional one-line summary</span>
            </label>
            <input
              id="lvSummary"
              type="text"
              className="input"
              placeholder="Ledger invariants, invoicing, proration, and settlement flows"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="lvBody">
              Markdown term list <span className="field-hint">Use ## headings and - bullets</span>
            </label>
            <textarea
              id="lvBody"
              required
              className="textarea"
              rows={9}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (validationError) setValidationError("");
              }}
            />
          </div>

          {validationError ? (
            <p className="field-hint" role="alert" style={{ color: "var(--danger)", margin: 0 }}>
              {validationError}
            </p>
          ) : null}

          {confirmDelete && existing ? (
            <div className="callout">
              <span>Delete this local vocabulary list?</span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onDelete(existing.slug);
                    onClose();
                  }}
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
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
                Save list
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}
