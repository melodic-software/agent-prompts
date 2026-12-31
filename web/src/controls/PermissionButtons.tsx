import type { ReactNode } from "react";

import { describePermission, PERMISSIONS } from "../domain/permission.ts";
import type { DeliveryMode, ProfileDelivery } from "../domain/types.ts";

type PermissionButtonsProps = {
  readonly allowed?: readonly DeliveryMode[];
  readonly note?: ReactNode;
} & (
  | {
      readonly withPromptDefault?: false;
      readonly value: DeliveryMode;
      readonly onChange: (mode: DeliveryMode) => void;
    }
  | {
      readonly withPromptDefault: true;
      readonly value: ProfileDelivery;
      readonly onChange: (mode: ProfileDelivery) => void;
    }
);

/** What the agent may do, as buttons in the order of freedom. No arrow key and no letter changes it. */
export function PermissionButtons(props: PermissionButtonsProps) {
  const { value, allowed, note } = props;
  const isAllowed = (mode: DeliveryMode) => !allowed || allowed.includes(mode);
  const meaning = PERMISSIONS.find(({ mode }) => mode === value)?.meaning;
  const onlyReads = allowed?.length === 1 && allowed[0] === "read-only";
  return (
    <fieldset className="permission" aria-label="The agent may">
      <span className="permission-name" aria-hidden="true">
        The agent may
      </span>
      {props.withPromptDefault ? (
        <button
          type="button"
          className="permission-button"
          aria-pressed={value === "prompt-default"}
          onClick={() => props.onChange("prompt-default")}
        >
          {describePermission("prompt-default")}
        </button>
      ) : null}
      {PERMISSIONS.map(({ mode, label }) => (
        <button
          key={mode}
          type="button"
          className="permission-button"
          data-value={mode}
          aria-pressed={value === mode}
          disabled={!isAllowed(mode)}
          onClick={() => props.onChange(mode)}
        >
          {label}
        </button>
      ))}
      <span className="permission-meaning">
        {onlyReads ? "This prompt only reads." : meaning} {note}
      </span>
    </fieldset>
  );
}
