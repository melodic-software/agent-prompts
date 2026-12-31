import type { PromptItem } from "../domain/types.ts";
import { type DraftStore, useDraft, useModalDialog } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";

interface LocalPromptDialogProps {
  readonly open: boolean;
  readonly existing: PromptItem | null;
  readonly drafts: DraftStore;
  readonly onClose: () => void;
  readonly onSave: (payload: {
    readonly existingSlug: string | null;
    readonly title: string;
    readonly category: string;
    readonly slot: string;
    readonly summary: string;
    readonly body: string;
  }) => void;
  readonly onDelete: (slug: string) => void;
}

export function LocalPromptDialog(props: LocalPromptDialogProps) {
  const { open, existing, drafts, onSave, onDelete } = props;
  const { fields, isDirty, patch, clear } = useDraft(drafts, `prompt:${existing?.slug ?? "new"}`, {
    title: existing?.title ?? "",
    category: existing?.category ?? "Custom",
    slot: existing?.slot ?? "Task",
    summary: existing?.summary ?? "",
    body: existing?.promptMd ?? "",
  });
  const { title, category, slot, summary, body } = fields;

  function onClose() {
    clear();
    props.onClose();
  }

  const { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard } =
    useModalDialog({ open, onClose, isDirty });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      existingSlug: existing?.slug ?? null,
      title: title.trim(),
      category: category.trim() || "Custom",
      slot,
      summary: summary.trim(),
      body: body.trim(),
    });
    onClose();
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="localPromptDialogTitle">
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="localPromptDialogTitle">
              {existing ? "Edit local prompt" : "New local prompt"}
            </h2>
            <p>Saved strictly in browser storage and your JSON exports.</p>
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
            <div className="dialog-confirm-bar" role="alert">
              <span>Discard unsaved prompt changes?</span>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={cancelDiscard}>
                  Keep editing
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={confirmDiscard}>
                  Discard
                </button>
              </div>
            </div>
          ) : null}

          <div className="field">
            <label className="field-label" htmlFor="lpTitle">
              Title
            </label>
            <input
              id="lpTitle"
              type="text"
              required
              className="input"
              placeholder="e.g., Audit incident timeline"
              value={title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </div>

          <div className="two-col">
            <div className="field">
              <label className="field-label" htmlFor="lpCategory">
                Category
              </label>
              <input
                id="lpCategory"
                type="text"
                required
                className="input"
                value={category}
                onChange={(e) => patch({ category: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="lpSlot">
                Slot
              </label>
              <select
                id="lpSlot"
                className="select"
                value={slot}
                onChange={(e) => patch({ slot: e.target.value })}
              >
                <option value="Task">Task</option>
                <option value="Overrides / Standalone">Overrides / Standalone</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="lpSummary">
              One-line summary
            </label>
            <input
              id="lpSummary"
              type="text"
              required
              className="input"
              placeholder="Summarize timeline, impact, and follow-up actions."
              value={summary}
              onChange={(e) => patch({ summary: e.target.value })}
            />
          </div>

          <div className="field">
            <div className="field-label">
              <label htmlFor="lpBody">Prompt Markdown</label>
              <span id="lpBody-hint" className="field-hint">
                Use {"{{PARAM}}"} for form inputs
              </span>
            </div>
            <textarea
              id="lpBody"
              required
              aria-describedby="lpBody-hint"
              className="textarea"
              rows={6}
              placeholder="Analyze {{TARGET}} and report root cause with evidence."
              value={body}
              onChange={(e) => patch({ body: e.target.value })}
            />
          </div>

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
                onClick={() => {
                  onDelete(existing.slug);
                  onClose();
                }}
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-secondary" onClick={requestClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!title.trim() || !summary.trim() || !body.trim()}
              >
                Save prompt
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}

interface ShortcutsDialogProps {
  readonly open: boolean;
  readonly modKey: string;
  readonly onClose: () => void;
}

export function ShortcutsDialog({ open, modKey, onClose }: ShortcutsDialogProps) {
  const { dialogRef, requestClose } = useModalDialog({ open, onClose });

  const rows: readonly (readonly [string, string])[] = [
    ["Focus search", "/"],
    ["Quick jump to any prompt", `${modKey}+K`],
    ["Press the main Copy of the page", `${modKey}+Shift+C`],
    ["Show keyboard shortcuts", "?"],
    ["Close dialog or menu", "Esc"],
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shortcutsTitle"
      style={{ width: "min(400px, calc(100vw - 24px))" }}
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <h2 id="shortcutsTitle">Keyboard shortcuts</h2>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close shortcuts"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="dialog-body" style={{ gap: 10, fontSize: "0.875rem" }}>
          {rows.map(([label, shortcut]) => (
            <div
              key={label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span>{label}</span>
              <kbd className="tag input-mono">{shortcut}</kbd>
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}
