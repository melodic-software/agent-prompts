import { useState } from "react";

import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { KIND } from "../look/look.ts";
import { dayOf } from "../state/clock.ts";
import { useDraft } from "../state/uiHooks.ts";

const SIGNS = { prompt: KIND.prompts, list: KIND.vocabulary } as const;

interface OwnTextFormProps {
  readonly thing: "prompt" | "list";
  readonly draftKey: string;
  readonly start: { readonly title: string; readonly text: string };
  readonly hint: string;
  readonly onSave: (title: string, text: string) => void;
  readonly onDelete?: (() => void) | undefined;
}

export function OwnTextForm(props: OwnTextFormProps) {
  const { thing, draftKey, start, hint, onSave, onDelete } = props;
  const { drafts, closeWindow } = useApp();
  const { fields, patch, clear } = useDraft(drafts, draftKey, { ...start, typedAt: 0 });
  const { title, text, typedAt } = fields;
  const differs = (now: typeof start) => now.title !== start.title || now.text !== start.text;
  const isChanged = differs(fields);
  const [wasDraft] = useState(isChanged);
  const [isAsked, setIsAsked] = useState(false);
  const lacks = { title: isAsked && !title.trim(), text: isAsked && !text.trim() };
  const type = (change: Partial<typeof start>) => {
    if (differs({ title, text, ...change })) patch({ ...change, typedAt: Date.now() });
    else clear();
  };
  const save = () => {
    const empty = title.trim() ? (text.trim() ? null : "own-text") : "own-title";
    if (empty) {
      setIsAsked(true);
      document.getElementById(empty)?.focus();
      return;
    }
    clear();
    onSave(title.trim(), text);
  };
  return (
    <Dialog
      title={`${onDelete ? "Edit" : "New"} ${thing}`}
      name="text-window"
      sign={SIGNS[thing]}
      main={{ label: `Save ${thing}`, run: save }}
      more={
        onDelete ? (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              clear();
              onDelete();
            }}
          >
            Delete
          </button>
        ) : null
      }
      onClose={closeWindow}
    >
      <div className="window-body stacked-fields">
        {wasDraft && isChanged ? (
          <p className="page-note">
            Draft of {dayOf(typedAt)}.{" "}
            <button type="button" className="text-button" onClick={clear}>
              Discard
            </button>
          </p>
        ) : null}
        <label htmlFor="own-title">
          Title {lacks.title ? <span className="danger">needed</span> : null}
        </label>
        <input
          id="own-title"
          type="text"
          autoComplete="off"
          aria-invalid={lacks.title || undefined}
          value={title}
          onChange={(event) => type({ title: event.target.value })}
        />
        <label htmlFor="own-text">
          Text {lacks.text ? <span className="danger">needed</span> : null}
        </label>
        <textarea
          id="own-text"
          className="code-field"
          rows={16}
          spellCheck={false}
          aria-describedby="own-text-hint"
          aria-invalid={lacks.text || undefined}
          value={text}
          onChange={(event) => type({ text: event.target.value })}
        />
        <p id="own-text-hint" className="muted small">
          {hint}
        </p>
      </div>
    </Dialog>
  );
}
