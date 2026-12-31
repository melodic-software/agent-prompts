import { useState } from "react";

import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { SIGN } from "../frame/places.ts";
import { useDraft } from "../state/uiHooks.ts";

const DRAFT = { name: "" };

/** Keeps the lists that are on under a name. */
export function PresetWindow() {
  const { lists, vocab, drafts, closeWindow, go } = useApp();
  const { fields, patch, clear } = useDraft(drafts, "save-preset", DRAFT);
  const [isAsked, setIsAsked] = useState(false);
  const isMissing = isAsked && !fields.name.trim();
  const save = () => {
    if (!fields.name.trim()) {
      setIsAsked(true);
      document.getElementById("preset-name")?.focus();
      return;
    }
    const id = vocab.saveCustomPreset(fields.name, lists.on);
    clear();
    if (id) go({ kind: "vocab-preset", presetId: id });
    else closeWindow();
  };
  return (
    <Dialog
      title="Save as preset"
      sign={SIGN.presets}
      main={{ label: "Save preset", run: save }}
      onClose={closeWindow}
    >
      <div className="window-body stacked-fields">
        <label htmlFor="preset-name">
          Name {isMissing ? <span className="danger">needed</span> : null}
        </label>
        <input
          id="preset-name"
          type="text"
          autoComplete="off"
          aria-invalid={isMissing || undefined}
          value={fields.name}
          onChange={(event) => patch({ name: event.target.value })}
        />
        <p className="muted">
          {pluralizeLists(lists.on.length)}:{" "}
          {resolveVocabDocs(vocab.allVocabs, lists.on)
            .map(({ title }) => title)
            .join(", ")}
        </p>
      </div>
    </Dialog>
  );
}
