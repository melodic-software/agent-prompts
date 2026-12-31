import { useId } from "react";

import type { Saving } from "../state/workStore.ts";

interface TemporaryRulesFieldProps {
  readonly value: string;
  readonly saving: Saving;
  readonly onChange: (value: string) => void;
}

export function TemporaryRulesField({ value, saving, onChange }: TemporaryRulesFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <div className="field-label">
        <label htmlFor={id}>Temporary rules</label>
        <span id={`${id}-hint`} className="field-hint">
          Copied last. {saving.state === "failed" ? "Not saved" : "Saved"} in this browser, never in
          a link.
        </span>
      </div>
      <textarea
        id={id}
        aria-describedby={`${id}-hint`}
        className="input"
        data-testid="temporary-rules"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
