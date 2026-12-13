import { useEffect, useRef, useState } from "react";

import type { PromptItem } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";

interface LocalPromptDialogProps {
  readonly open: boolean;
  readonly existing: PromptItem | null;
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
  const { open, existing, onClose, onSave, onDelete } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Custom");
  const [slot, setSlot] = useState("Task");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setTitle(existing?.title ?? "");
      setCategory(existing?.category ?? "Custom");
      setSlot(existing?.slot ?? "Task");
      setSummary(existing?.summary ?? "");
      setBody(existing?.promptMd ?? "");
      setConfirmDelete(false);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open, existing]);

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
    <dialog ref={dialogRef} aria-labelledby="localPromptDialogTitle" onClose={onClose}>
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="localPromptDialogTitle">
              {existing ? "Edit local prompt" : "New local prompt"}
            </h2>
            <p>Saved strictly in browser storage and your JSON exports.</p>
          </div>
          <button type="button" className="btn-icon" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <form className="dialog-body" onSubmit={handleSubmit}>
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
              onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setCategory(e.target.value)}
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
                onChange={(e) => setSlot(e.target.value)}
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
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="lpBody">
              Prompt Markdown <span className="field-hint">Use {"{{PARAM}}"} for form inputs</span>
            </label>
            <textarea
              id="lpBody"
              required
              className="textarea"
              rows={6}
              placeholder="Analyze {{TARGET}} and report root cause with evidence."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          {confirmDelete && existing ? (
            <div className="callout">
              <span>Delete this local prompt?</span>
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
                  Delete prompt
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
              <button type="submit" className="btn btn-primary">
                Save prompt
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}

interface QuickPickerDialogProps {
  readonly open: boolean;
  readonly prompts: readonly PromptItem[];
  readonly selectedSlug: string;
  readonly inComposer: boolean;
  readonly showDeprecated: boolean;
  readonly onClose: () => void;
  readonly onSelect: (slug: string) => void;
}

export function QuickPickerDialog(props: QuickPickerDialogProps) {
  const { open, prompts, selectedSlug, inComposer, showDeprecated, onClose, onSelect } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setQuery("");
      dlg.showModal();
      inputRef.current?.focus();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = prompts.filter((p) => {
    if (!showDeprecated && p.status === "deprecated") return false;
    if (terms.length === 0) return true;
    const hay =
      `${p.title} ${p.category} ${p.summary} ${p.params.map((x) => x.name).join(" ")}`.toLowerCase();
    return terms.every((word) => hay.includes(word));
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pickerDialogTitle"
      style={{ width: "min(580px, calc(100vw - 24px))" }}
      onClose={onClose}
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="pickerDialogTitle">Jump to prompt</h2>
            <p>Search by title, category, or parameter name.</p>
          </div>
          <button type="button" className="btn-icon" aria-label="Close picker" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          <div className="search-wrap">
            <label htmlFor="pickerSearchInput" className="sr-only">
              Filter prompts
            </label>
            <span className="search-icon">
              <Icon name="search" small />
            </span>
            <input
              ref={inputRef}
              id="pickerSearchInput"
              type="search"
              autoComplete="off"
              spellCheck={false}
              className="input"
              placeholder="Type to jump to any prompt…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <ul className="prompt-list" style={{ maxHeight: 360, overflowY: "auto" }}>
            {filtered.map((p) => {
              const active = inComposer && p.slug === selectedSlug;
              return (
                <li key={p.slug} className={`prompt-row ${active ? "active" : ""}`}>
                  <button
                    type="button"
                    className="prompt-row-select"
                    onClick={() => {
                      onSelect(p.slug);
                      onClose();
                    }}
                  >
                    <span className="prompt-row-title">{p.title}</span>
                    <span className="prompt-row-meta">
                      {p.category} · {p.summary}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  }, [open]);

  const rows: readonly (readonly [string, string])[] = [
    ["Focus search", "/"],
    ["Quick jump to any prompt", `${modKey}+K`],
    ["Copy active prompt", `${modKey}+Shift+C`],
    ["Close dialog or menu", "Esc"],
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shortcutsTitle"
      style={{ width: "min(400px, calc(100vw - 24px))" }}
      onClose={onClose}
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <h2 id="shortcutsTitle">Keyboard shortcuts</h2>
          <button type="button" className="btn-icon" aria-label="Close shortcuts" onClick={onClose}>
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
